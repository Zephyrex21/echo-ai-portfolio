import re


def detect(text):
    if re.search("[\u0900-\u097f]", text):
        return "hi"
    if re.search(
        r"¿|\b(qué|cuál|quién|proyectos|habilidades|estudia|muestra|educación|promedio|compara|tecnologías)\b",
        text,
        re.I,
    ):
        return "es"
    return "en"


translations = {
    "hi": {
        "candidate": "सौरभ राज शेखर दिल्ली के NSUT में कंप्यूटर साइंस और डेटा साइंस में बीटेक कर रहे हैं। उनके 2028 में स्नातक होने की उम्मीद है। उनके प्रोजेक्ट AI, डेटा विश्लेषण और फुल-स्टैक विकास से जुड़े हैं।",
        "cgpa": "सौरभ का सीजीपीए 7.36/10 है।",
        "dsa": "सौरभ ने 450+ कोडिंग समस्याएँ हल की हैं।",
        "empty": "सौरभ की प्रोफ़ाइल में इसकी पुष्टि नहीं मिली। आप किसी प्रोजेक्ट या तकनीक के बारे में पूछ सकते हैं।",
        "compare": "कृपया तुलना करने के लिए दो प्रोजेक्ट चुनें।",
        "extract": "अंग्रेज़ी में स्रोत का अंश",
        "shared": "साझी तकनीकें",
        "none": "कोई साझा तकनीक दर्ज नहीं है।",
        "only": "केवल इस प्रोजेक्ट में",
    },
    "es": {
        "candidate": "Saurabh Raj Shekhar estudia informática y ciencia de datos en NSUT, Delhi. Se espera que se gradúe en 2028. Sus proyectos abarcan IA aplicada, análisis de datos y desarrollo full stack.",
        "cgpa": "El promedio de Saurabh es de 7.36/10.",
        "dsa": "Saurabh ha resuelto más de 450 problemas de programación.",
        "empty": "No encontré ese dato en el perfil documentado de Saurabh. Pregunta por un proyecto o una tecnología.",
        "compare": "Selecciona dos proyectos para compararlos.",
        "extract": "Extracto en inglés",
        "shared": "Tecnologías comunes",
        "none": "No hay coincidencias registradas.",
        "only": "Solo en",
    },
}
