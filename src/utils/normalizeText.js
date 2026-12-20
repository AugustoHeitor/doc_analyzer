const normalizeText = (text) => {

    if (!text || typeof text !== 'string') {
        return '';
    }

    return text
        .normalize('NFC')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

export { normalizeText };