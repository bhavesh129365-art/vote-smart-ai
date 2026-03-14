document.addEventListener('DOMContentLoaded', () => {
    // Search Functionality
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    let searchTimeout;

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value.trim();
            
            if (query.length < 2) {
                searchResults.classList.add('hidden');
                return;
            }
            
            searchTimeout = setTimeout(() => {
                fetch(`/api/search?q=${encodeURIComponent(query)}`)
                    .then(res => res.json())
                    .then(data => {
                        searchResults.innerHTML = '';
                        if (data.length === 0) {
                            searchResults.innerHTML = '<div class="p-3 text-muted text-center">No results found</div>';
                            searchResults.classList.remove('hidden');
                            return;
                        }
                        
                        data.forEach(item => {
                            const resultEl = document.createElement('a');
                            resultEl.href = item.link;
                            resultEl.className = 'search-result-item';
                            resultEl.innerHTML = `
                                <span class="search-result-type">${item.type}</span>
                                <span>${item.name}</span>
                            `;
                            searchResults.appendChild(resultEl);
                        });
                        searchResults.classList.remove('hidden');
                    })
                    .catch(e => console.error("Search error:", e));
            }, 300);
        });

        // Close search on click outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.add('hidden');
            }
        });
    }

    // Compare Functionality
    const compareBtn = document.getElementById('compareBtn');
    if (compareBtn) {
        compareBtn.addEventListener('click', () => {
            const p1 = document.getElementById('party1Select').value;
            const p2 = document.getElementById('party2Select').value;
            
            if (!p1 || !p2) {
                alert('Please select two parties to compare.');
                return;
            }
            
            const resultsDiv = document.getElementById('compareResults');
            resultsDiv.innerHTML = '<div class="text-center w-100"><p>Loading comparison...</p></div>';
            resultsDiv.classList.remove('hidden');
            
            fetch(`/api/compare?p1=${p1}&p2=${p2}`)
                .then(res => res.json())
                .then(data => {
                    resultsDiv.innerHTML = '';
                    
                    const renderParty = (party) => {
                        if (!party) return '<div class="glass-card compare-party-card p-4 mx-2"><p>Party data not found.</p></div>';
                        
                        const ideologiesHtml = party.ideology.map(i => `<span class="tag">${i}</span>`).join('');
                        
                        return `
                            <div class="glass-card compare-party-card p-4 mx-2" style="border-top-color: ${party.color}">
                                <div class="d-flex justify-content-between align-items-center mb-3">
                                    <h2 class="m-0">${party.shortName}</h2>
                                    <span class="badge" style="background-color: ${party.color}; color: white">${party.symbol}</span>
                                </div>
                                <h4 class="mb-3">${party.name}</h4>
                                <p><strong>Leader:</strong> ${party.leader}</p>
                                <p><strong>Founded:</strong> ${party.founded}</p>
                                <div class="mt-3">
                                    <strong>Ideologies:</strong>
                                    <div class="tags mt-2">${ideologiesHtml}</div>
                                </div>
                            </div>
                        `;
                    };
                    
                    resultsDiv.innerHTML = renderParty(data.party1) + renderParty(data.party2);
                })
                .catch(err => {
                    resultsDiv.innerHTML = '<div class="text-center w-100 text-danger"><p>Error loading comparison. Please try again.</p></div>';
                    console.error("Compare error:", err);
                });
        });
    }

    // Chat Functionality
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessageBtn');
    const chatMessages = document.getElementById('chatMessages');

    const sendMessage = () => {
        if (!chatInput || !sendBtn) return;
        
        const text = chatInput.value.trim();
        if (!text) return;
        
        // Add user message
        const userMsg = document.createElement('div');
        userMsg.className = 'message user fade-in';
        userMsg.innerHTML = `<div class="message-content">${text}</div>`;
        chatMessages.appendChild(userMsg);
        
        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Add loading indicator
        const tempId = 'loading-' + Date.now();
        const loadingMsg = document.createElement('div');
        loadingMsg.className = 'message bot pl-3';
        loadingMsg.id = tempId;
        loadingMsg.innerHTML = `<div class="message-content text-muted small">Thinking...</div>`;
        chatMessages.appendChild(loadingMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Send API request
        fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        })
        .then(res => res.json())
        .then(data => {
            document.getElementById(tempId).remove();
            const botMsg = document.createElement('div');
            botMsg.className = 'message bot fade-in';
            botMsg.innerHTML = `<div class="message-content">${data.reply}</div>`;
            chatMessages.appendChild(botMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        })
        .catch(err => {
            document.getElementById(tempId).remove();
            console.error("Chat error:", err);
            const errMsg = document.createElement('div');
            errMsg.className = 'message bot fade-in';
            errMsg.innerHTML = `<div class="message-content text-danger border border-danger">Sorry, I couldn't connect to the server. Please try again later.</div>`;
            chatMessages.appendChild(errMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    };

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});
