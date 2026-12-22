package com.docupath.translation;

import java.util.List;

interface TranslationProvider {
    List<String> translate(List<String> segments, String sourceLang, String targetLang);
}
