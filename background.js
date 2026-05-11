chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
      id: "saveWord",
      title: "📚 Save to flashcards",
      contexts: ["selection"]
    });
  });
  
  // ✅ グローバルで1回だけ定義する
 


chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "saveWord") {
        const selectedWord = info.selectionText.trim();
        
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${selectedWord}`)
        .then(res => res.json())
        .then(data => {
          const meaning = data[0]?.meanings[0]?.definitions[0]?.definition || "No definition found";
          const synonyms = data[0]?.meanings[0]?.definitions[0]?.synonyms || [];

          chrome.storage.local.get("flashcards", (result) => {
            const flashcards = result.flashcards || [];
  
            // ✅ 重複チェック
            if (!flashcards.some(card => card.word === selectedWord)) {
              flashcards.push({ word: selectedWord, meaning, synonyms});
              chrome.storage.local.set({ flashcards });
            }
          });
        });
    }
  });