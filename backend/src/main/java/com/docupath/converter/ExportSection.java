package com.docupath.converter;

import java.util.List;

public record ExportSection(
        String heading,
        List<String> lines
) {
}
