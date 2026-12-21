package com.docupath.ai;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.MatchResult;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class DocumentContext {

    private static final int CHUNK_SIZE = 3_000;
    private static final int OVERVIEW_CHUNKS = 9;
    private static final int TOPIC_CHUNKS = 4;
    private static final Pattern CHAPTER = Pattern.compile(
            "(?imu)^\\h*(?:chương|chuong|chapter|phần|phan|part)\\h+(?:[0-9]+|[ivxlcdm]+)"
                    + "(?=[\\h.:–—-]|$)[^\\r\\n]*"
    );
    private static final Pattern WORD = Pattern.compile("[\\p{L}\\p{N}]{3,}");
    private static final Set<String> COMMON_WORDS = Set.of(
            "chuong", "chapter", "phan", "part", "kien", "thuc", "gioi", "thieu",
            "cac", "cua", "cho", "voi", "trong", "nhung", "the", "and", "with", "for"
    );
    private static final Pattern WHITESPACE = Pattern.compile("\\s+", Pattern.UNICODE_CHARACTER_CLASS);

    private DocumentContext() {
    }

    public static List<String> overview(String text) {
        return sample(chunks(text), OVERVIEW_CHUNKS);
    }

    public static List<String> forChapter(String text, String title, List<String> topics) {
        String normalizedTitle = normalize(title);
        Matcher headings = CHAPTER.matcher(text);
        int chapterStart = -1;
        while (headings.find()) {
            if (chapterStart >= 0) {
                return sample(chunks(text.substring(chapterStart, headings.start())), OVERVIEW_CHUNKS);
            }
            String heading = normalize(headings.group());
            String headingTitle = heading.replaceFirst("^(?:chuong|chapter|phan|part) \\S+\\s*", "");
            if (normalizedTitle.equals(heading) || normalizedTitle.equals(headingTitle)) {
                chapterStart = headings.start();
            }
        }
        if (chapterStart >= 0) {
            return sample(chunks(text.substring(chapterStart)), OVERVIEW_CHUNKS);
        }

        Set<String> titleWords = words(normalizedTitle);
        Set<String> topicWords = words(normalize(String.join(" ", topics)));
        List<String> parts = chunks(text);
        List<RankedChunk> matches = new ArrayList<>();
        for (int index = 0; index < parts.size(); index++) {
            String normalized = normalize(parts.get(index));
            Set<String> candidateWords = words(normalized);
            long titleMatches = titleWords.stream().filter(candidateWords::contains).count();
            long topicMatches = topicWords.stream().filter(candidateWords::contains).count();
            boolean titlePhrase = !normalizedTitle.isBlank()
                    && (" " + normalized + " ").contains(" " + normalizedTitle + " ");
            if (titlePhrase || hasRelevantWords(titleMatches, titleWords.size())
                    || hasRelevantWords(topicMatches, topicWords.size())) {
                matches.add(new RankedChunk(index, (titlePhrase ? 10 : 0) + titleMatches * 3 + topicMatches));
            }
        }
        return matches.stream()
                .sorted(Comparator.comparingLong(RankedChunk::score).reversed())
                .limit(TOPIC_CHUNKS)
                .sorted(Comparator.comparingInt(RankedChunk::index))
                .map(match -> parts.get(match.index()))
                .toList();
    }

    public static boolean containsQuote(List<String> passages, String citation) {
        if (citation == null || citation.isBlank()) {
            return false;
        }
        String quote = compactWhitespace(citation);
        return passages.stream().map(DocumentContext::compactWhitespace).anyMatch(passage -> passage.contains(quote));
    }

    private static List<String> chunks(String text) {
        List<String> result = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(start + CHUNK_SIZE, text.length());
            if (end < text.length()) {
                int boundary = text.lastIndexOf('\n', end - 1);
                if (boundary < start + CHUNK_SIZE / 2) {
                    boundary = text.lastIndexOf(' ', end - 1);
                }
                if (boundary >= start + CHUNK_SIZE / 2) {
                    end = boundary + 1;
                } else if (Character.isHighSurrogate(text.charAt(end - 1))) {
                    end--;
                }
            }
            String part = text.substring(start, end).strip();
            if (!part.isEmpty()) {
                result.add(part);
            }
            start = end;
        }
        return result;
    }

    private static List<String> sample(List<String> parts, int limit) {
        if (parts.size() <= limit) {
            return parts;
        }
        List<String> result = new ArrayList<>(limit);
        for (int index = 0; index < limit; index++) {
            result.add(parts.get(index * (parts.size() - 1) / (limit - 1)));
        }
        return result;
    }

    private static boolean hasRelevantWords(long matches, int totalWords) {
        return matches > 0 && matches >= Math.min(2, totalWords);
    }

    private static Set<String> words(String text) {
        return WORD.matcher(text).results().map(MatchResult::group)
                .filter(word -> !COMMON_WORDS.contains(word))
                .collect(Collectors.toSet());
    }

    private static String normalize(String text) {
        return Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replace("đ", "d")
                .replaceAll("\\p{M}+", "")
                .replaceAll("[^\\p{L}\\p{N}]+", " ")
                .strip();
    }

    private static String compactWhitespace(String text) {
        return WHITESPACE.matcher(Normalizer.normalize(text, Normalizer.Form.NFC)).replaceAll(" ").strip();
    }

    private record RankedChunk(int index, long score) {
    }
}
