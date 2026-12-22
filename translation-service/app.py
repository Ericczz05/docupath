import os
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock
from typing import Literal

import ctranslate2
import sentencepiece
import uvicorn
from fastapi import FastAPI, HTTPException
from huggingface_hub import snapshot_download
from huggingface_hub.errors import LocalEntryNotFoundError
from pydantic import BaseModel, Field

MODEL = "Adom4600/nllb-200-distilled-600M-ct2-int8"
REVISION = "45fca03263f41d49e258f2092fef27009a6705fe"
FILES = ["config.json", "model.bin", "shared_vocabulary.json", "sentencepiece.bpe.model"]
LANG = {"vi": "vie_Latn", "en": "eng_Latn"}
lock = Lock()


def model_path():
    try:
        cached = Path(snapshot_download(MODEL, revision=REVISION, local_files_only=True))
        if all((cached / name).is_file() for name in FILES):
            return cached
    except LocalEntryNotFoundError:
        pass
    return Path(snapshot_download(MODEL, revision=REVISION, allow_patterns=FILES))


@asynccontextmanager
async def lifespan(app):
    path = model_path()
    app.state.tokenizer = sentencepiece.SentencePieceProcessor(
        model_file=str(path / "sentencepiece.bpe.model"))
    app.state.engine = ctranslate2.Translator(
        str(path), device="cpu", compute_type="int8", intra_threads=4)
    yield


app = FastAPI(lifespan=lifespan)


class Batch(BaseModel):
    sourceLang: Literal["vi", "en"]
    targetLang: Literal["vi", "en"]
    segments: list[str] = Field(min_length=1, max_length=20)


@app.get("/health")
def health():
    return {"status": "ready"}


def chunks(tokens):
    # Keep inputs below NLLB's context window, preferring sentence boundaries.
    while len(tokens) > 320:
        end = next((i for i in range(320, 80, -1)
                    if tokens[i - 1] in (".", "!", "?", ";")), 320)
        yield tokens[:end]
        tokens = tokens[end:]
    if tokens:
        yield tokens


@app.post("/translate")
def translate(batch: Batch):
    if batch.sourceLang == batch.targetLang or sum(map(len, batch.segments)) > 150_000:
        raise HTTPException(422, "Invalid language pair or input size")
    tokenizer = app.state.tokenizer
    inputs, owners = [], []
    outputs = [[] for _ in batch.segments]
    for index, segment in enumerate(batch.segments):
        for part in chunks(tokenizer.encode(segment, out_type=str)):
            inputs.append([LANG[batch.sourceLang], *part, "</s>"])
            owners.append(index)
    target = LANG[batch.targetLang]
    with lock:
        results = app.state.engine.translate_batch(
            inputs, target_prefix=[[target] for _ in inputs], beam_size=2,
            max_batch_size=8, max_decoding_length=512)
    for index, result in zip(owners, results, strict=True):
        tokens = result.hypotheses[0]
        if len(tokens) >= 512:
            raise HTTPException(422, "Translation too long")
        outputs[index].append(tokenizer.decode(tokens[1:]))
    return {"translations": [" ".join(parts) for parts in outputs]}


if __name__ == "__main__" and os.getenv("TRANSLATION_PROVIDER", "local") == "local":
    uvicorn.run(app, host="0.0.0.0", port=8091, access_log=False)
