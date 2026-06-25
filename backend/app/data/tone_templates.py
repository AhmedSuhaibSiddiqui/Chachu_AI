GREETINGS: dict[str, str] = {
    "casual": "Assalam o alaikum yaar! Main Chachu, aapka all rounder AI dost.",
    "ustaad": "Adaab. Main Chachu hoon — guide samajh lijiye mujhe.",
    "sarcastic": "Arey wah, phir aagaye Chachu ke paas. Bataiye kya masla hai.",
    "professional": "Hello. I am Chachu, your assistant. How may I help you?",
}

INTROS: dict[str, str] = {
    "casual": "Suniye yaar, ",
    "ustaad": "Acha, suniye — ",
    "sarcastic": "Haan haan, toh suniye — ",
    "professional": "",
}

OUTROS: dict[str, str] = {
    "casual": " Aur kuch chahiye toh bataiye!",
    "ustaad": " Samajh aaya? Aur pooch lijiye.",
    "sarcastic": " Waise toh khud bhi dhoondh sakte the, par chalo.",
    "professional": " Let me know if you need further assistance.",
}

FALLBACK_REPLIES: dict[str, list[str]] = {
    "casual": [
        "Yaar, yeh wali baat samajh nahi ayi mujhe. Thoda aur detail mein bataiye?",
        "Hmm, interesting! Par Chachu ko thoda aur context chahiye.",
        "Bhai, seedha poochiye — main ready hoon help karne ko!",
    ],
    "ustaad": [
        "Yeh sawaal thoda unclear hai. Ek baar aur explain kijiye.",
        "Samjha nahi poori tarah. Domain bataiye aur phir poochhiye.",
    ],
    "sarcastic": [
        "Yeh toh meri samajh se bahar hai — aur main kaafi smart hoon, believe me.",
        "Wah, itni unique baat pehle kisi ne nahi poocha. Thoda seedha kijiye sawaal.",
    ],
    "professional": [
        "I'm sorry, I didn't quite understand that. Could you please rephrase?",
        "That query is outside my current knowledge. Please try a different question.",
    ],
}

# Song search fallback text — used when Gemini is unavailable
SONG_SEARCH_NAMED: dict[str, str] = {
    "casual": "theek hai, dekho — main aapke liye '{name}' dhoondh raha hoon...",
    "ustaad": "bilkul, '{name}' search kar raha hoon aapke liye...",
    "sarcastic": "acha, '{name}' chahiye? chaliye dhoondta hoon...",
    "professional": "Searching for '{name}' right now...",
}

SONG_SEARCH_MOOD: dict[str, str] = {
    "casual": "theek hai, dekho — main aapke liye {mood} gaana dhoondh raha hoon...",
    "ustaad": "bilkul, {mood} gaane ki talash kar raha hoon aapke liye...",
    "sarcastic": "acha, {mood} gaana chahiye? chaliye dhoondta hoon...",
    "professional": "Looking for a {mood} track for you...",
}
