let selectedFormat = 'twitter';
let dramaLevel = 3;

// Format tabs
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        selectedFormat = tab.dataset.format;
    });
});

// Drama meter
const dramaSlider = document.getElementById('dramaLevel');
const dramaValueEmoji = document.getElementById('dramaValueEmoji');
const emojis = ['☕', '😏', '🌶️', '🔥', '💀'];

function updateMeter() {
    const val = parseInt(dramaSlider.value);
    const min = parseInt(dramaSlider.min);
    const max = parseInt(dramaSlider.max);

    // Calculate percentage for background gradient
    const percentage = ((val - min) / (max - min)) * 100;
    dramaSlider.style.setProperty('--val', `${percentage}%`);

    dramaLevel = val;
    dramaValueEmoji.textContent = emojis[val - 1];

    // Add pulse animation on change
    dramaValueEmoji.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.5)' },
        { transform: 'scale(1)' }
    ], { duration: 200 });
}

dramaSlider.addEventListener('input', updateMeter);
// Initial call to set state
updateMeter();

// Generate
document.getElementById('generateBtn').addEventListener('click', generateDrama);
document.getElementById('eventInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') generateDrama();
});

// Copy button
document.getElementById('copyBtn').addEventListener('click', () => {
    const content = document.getElementById('resultContent').innerText;
    navigator.clipboard.writeText(content);
    showToast('Copied! 📋');
});

// Regen button
document.getElementById('regenBtn').addEventListener('click', generateDrama);

async function generateDrama() {
    const event = document.getElementById('eventInput').value.trim();
    if (!event) {
        showToast('Enter an event first! 📜');
        return;
    }

    const btn = document.getElementById('generateBtn');
    const resultSection = document.getElementById('resultSection');

    btn.disabled = true;
    btn.classList.add('loading');
    resultSection.classList.remove('show');

    const dramaDesc = ['subtle and mild', 'moderately dramatic', 'pretty spicy', 'very chaotic', 'absolutely unhinged maximum chaos'];

    const formatPrompts = {
        twitter: `Twitter/X thread. Each post needs: author, handle, content, timestamp, replies, retweets, likes, views.`,
        reddit: `Reddit AITA/TIFU post. First is main post (subreddit, author, title, content, upvotes). Rest are comments.`,
        discord: `Discord server chat. Each message: author, role (admin/mod/member), timestamp, content, reactions array.`,
        messenger: `Messenger group chat. Each message: author, content, side (incoming/outgoing).`,
        tiktok: `TikTok video+comments. First is video (author, content). Rest are comments with author, content, likes.`,
        reality: `Reality TV show. Alternating SCENES and CONFESSIONALS. Each: author, title (like "The Emperor"), content. Scenes have dramatic directions in [brackets].`
    };

    const prompt = `Create a ${dramaDesc[dramaLevel - 1]} dramatization of "${event}" as ${selectedFormat} content.

${formatPrompts[selectedFormat]}

Rules:
- Keep historical facts accurate
- Use modern slang, emojis, internet humor
- Create 8-12 messages
- Creative usernames based on historical figures
- Be funny and chaotic

Return ONLY valid JSON array:
[{"author":"name","handle":"@user","content":"text","timestamp":"2h","replies":123,"retweets":456,"likes":789,"views":12345,"side":"incoming","role":"admin","subreddit":"SubName","title":"Title","upvotes":1234,"reactions":["😂"]}]`;

    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.7 + (dramaLevel * 0.05),
                max_tokens: 3000
            })
        });

        if (!response.ok) throw new Error('API error');

        const data = await response.json();
        let content = data.choices[0].message.content;
        content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

        const messages = JSON.parse(content);
        displayDrama(messages, selectedFormat, event);

    } catch (error) {
        console.error(error);
        displayMockData(event);
    } finally {
        btn.disabled = false;
        btn.classList.remove('loading');
    }
}

function displayDrama(messages, format, event) {
    const resultSection = document.getElementById('resultSection');
    const resultTitle = document.getElementById('resultTitle');
    const resultContent = document.getElementById('resultContent');

    resultTitle.textContent = `🎭 ${event}`;
    let html = '';

    // --- ICONS (SVGs) ---
    const icons = {
        x: {
            logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>',
            verified: '<svg viewBox="0 0 24 24" aria-label="Verified account" fill="#1d9bf0"><g><path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .495.083.965.238 1.4-1.272.65-2.147 2.02-2.147 3.6 0 1.435.716 2.69 1.77 3.276.592 2.697 3.037 4.624 5.918 4.624 2.193 0 4.14-1.11 5.25-2.83 1.113 1.72 3.058 2.83 5.25 2.83 2.88 0 5.326-1.927 5.918-4.624 1.053-.587 1.77-1.842 1.77-3.276zm-11.75 4.5L6 12.25l1.625-1.625 3.125 3.125 8.125-9.125 1.75 1.5-9.875 10.875z"></path></g></svg>',
            reply: '<svg viewBox="0 0 24 24"><g><path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.245c-4.42 0-8.005-3.58-8.005-8zm1.5 0c0 3.59 2.911 6.5 6.505 6.5h1.745v3.18l6.535-3.62c2.1-1.16 3.401-3.37 3.401-5.76 0-3.66-2.965-6.63-6.629-6.63H9.756c-3.594 0-6.505 2.91-6.505 6.5z"></path></g></svg>',
            retweet: '<svg viewBox="0 0 24 24"><g><path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z"></path></g></svg>',
            like: '<svg viewBox="0 0 24 24"><g><path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.605 3.01.894 1.81.846 4.17-.514 6.67z"></path></g></svg>',
            views: '<svg viewBox="0 0 24 24"><g><path d="M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"></path></g></svg>',
            share: '<svg viewBox="0 0 24 24"><g><path d="M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.12 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z"></path></g></svg>'
        },
        reddit: {
            up: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l-10 10h6v8h8v-8h6L12 3z"/></svg>',
            down: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21l10-10h-6V3h-8v8H2l10 10z"/></svg>',
            comment: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>',
            share: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.66 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92 0-1.61-1.31-2.92-2.92-2.92z"/></svg>'
        },
        tiktok: {
            heart: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 8.7C19.3 2.3 9.3 2.6 4.6 8.3c-4.5 5.4-3.5 14.6 2.4 20.3L23.5 45c.3.3.7.3 1 0l16.5-16.4c5.9-5.7 6.9-14.9 2.4-20.3-4.7-5.7-14.7-6-19.4.4z"/></svg>',
            comment: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 3C11.9 3 2.1 11.2 2.1 21.3c0 5 2.4 9.6 6.3 12.9V45l8.7-4.8c2.2.6 4.5.9 6.9.9 12.1 0 21.9-8.2 21.9-18.3S36.1 3 24 3z"/></svg>',
            bookmark: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M37 43l-13-6-13 6V9c0-2.2 1.8-4 4-4h18c2.2 0 4 1.8 4 4v34z"/></svg>',
            share: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M34.8 19.3L46.5 7.6l-11.7-11.7v7C13.2 2.9 2.3 22.8 2.3 43.1c4.5-8.4 12.8-13.8 22.5-13.8v7z"/></svg>',
            music: '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 3v29.4c-1.3-.6-2.8-.9-4.4-.9-5.8 0-10.6 4.7-10.6 10.6S13.7 52.7 19.6 52.7c5.8 0 10.6-4.7 10.6-10.6V14.1h13V3H24z"/></svg>'
        },
        chat: {
            call: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/></svg>',
            video: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>',
            info: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>'
        }
    };

    if (format === 'twitter') {
        const timestamp = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        html = `
        <div class="x-container">
            <div class="x-post">
                <div class="x-avatar">AI</div>
                <div class="x-content">
                    <div class="x-header">
                        <span class="x-name">ChaosGPT</span>
                        <div class="x-verified">${icons.x.verified}</div>
                        <span class="x-handle">@chaos_history</span>
                        <span class="x-time">· ${timestamp}</span>
                    </div>
                    <div class="x-text">${messages[0].content || messages[0]}</div>
                    <div class="x-actions">
                        <div class="x-action reply">${icons.x.reply} <span>${formatNum(messages[0].replies || 34)}</span></div>
                        <div class="x-action retweet">${icons.x.retweet} <span>${formatNum(messages[0].retweets || 12)}</span></div>
                        <div class="x-action like">${icons.x.like} <span>${formatNum(messages[0].likes || 896)}</span></div>
                        <div class="x-action views">${icons.x.views} <span>${formatNum(messages[0].views || 2400)}</span></div>
                        <div class="x-action share">${icons.x.share}</div>
                    </div>
                </div>
            </div>
            ${messages.slice(1).map(msg => `
            <div class="x-post" style="border-top:none;">
                <div class="x-avatar" style="background:linear-gradient(45deg, #FF9800, #F44336)">${((msg.author && msg.author[0]) || 'U')}</div>
                <div class="x-content">
                    <div class="x-header">
                        <span class="x-name">${msg.author || 'User'}</span>
                        <span class="x-handle">${msg.handle || '@' + (msg.author || 'user').toLowerCase().replace(/\s/g, '')}</span>
                        <span class="x-time">· ${msg.timestamp || '2m'}</span>
                    </div>
                    <div class="x-text">${msg.content || msg}</div>
                    <div class="x-actions">
                         <div class="x-action">${icons.x.reply} ${formatNum(msg.replies)}</div>
                         <div class="x-action">${icons.x.like} ${formatNum(msg.likes)}</div>
                         <div class="x-action">${icons.x.share}</div>
                    </div>
                </div>
            </div>`).join('')}
        </div>`;
    }
    else if (format === 'reddit') {
        const post = messages[0];
        html = `
        <div class="reddit-container">
            <div class="reddit-post">
                <div class="reddit-votebar">
                    <div class="reddit-vote-btn up">${icons.reddit.up}</div>
                    <div class="reddit-score">${formatNum(post.upvotes || 15200)}</div>
                    <div class="reddit-vote-btn down">${icons.reddit.down}</div>
                </div>
                <div class="reddit-main">
                    <div class="reddit-postmeta">
                        <span class="reddit-sub">r/${post.subreddit || 'HistoryMemes'}</span>
                        <span>• Posted by u/${post.author || 'DramaBot'} • ${post.timestamp || '4h ago'}</span>
                    </div>
                    <div class="reddit-title">${post.title || (post.content ? post.content.split('.')[0] : 'Historical Event')}</div>
                    <div class="reddit-body">${post.content || ''}</div>
                    <div class="reddit-actions-bar">
                        <div class="reddit-action">${icons.reddit.comment} ${formatNum(post.replies || 456)} Comments</div>
                        <div class="reddit-action">${icons.reddit.share} Share</div>
                    </div>
                </div>
            </div>
            <div class="reddit-comment-section">
                ${messages.slice(1).map((msg, i) => `
                <div class="reddit-comment" style="margin-left: ${Math.min(i * 10, 40)}px">
                    <div class="reddit-comment-avatar"></div>
                    <div class="reddit-comment-content">
                        <div class="reddit-comment-meta">
                            <span class="reddit-comment-author">u/${msg.author || `user_${Math.floor(Math.random() * 1000)}`}</span>
                            <span>• ${msg.timestamp || `${Math.floor(Math.random() * 10)}h ago`}</span>
                        </div>
                        <div class="reddit-comment-body">${msg.content || msg}</div>
                        <div class="reddit-comment-actions">
                            <span class="reddit-comment-action">${icons.reddit.up}</span>
                            <span>${formatNum(msg.upvotes || Math.floor(Math.random() * 500))}</span>
                            <span class="reddit-comment-action">${icons.reddit.down}</span>
                            <span class="reddit-comment-action">Reply</span>
                        </div>
                    </div>
                </div>
                `).join('')}
            </div>
        </div>`;
    }
    else if (format === 'discord') {
        html = `
        <div class="discord-container">
            <div class="discord-channel-header">
                <span style="color:#949ba4;font-size:24px;line-height:1;margin-right:8px;">#</span>
                <span>general-chaos</span>
            </div>
            <div class="discord-messages">
                <div class="discord-msg-group">
                    <div class="discord-msg">
                        <div class="discord-msg-avatar">BOT</div>
                        <div class="discord-msg-content">
                            <div class="discord-msg-header">
                                <span class="discord-msg-author" style="color:#5865F2">DramaBot</span>
                                <span class="discord-badge">BOT</span>
                                <span class="discord-msg-time">Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div class="discord-msg-text">${messages[0].content || messages[0]}</div>
                            ${messages[0].reactions?.length ? `<div class="discord-msg-reactions">${messages[0].reactions.map(r => `<span class="discord-reaction">${r} 1</span>`).join('')}</div>` : ''}
                        </div>
                    </div>
                </div>
                ${messages.slice(1).map(msg => `
                <div class="discord-msg">
                    <div class="discord-msg-avatar" style="background:#${Math.floor(Math.random() * 16777215).toString(16)}">${(msg.author && msg.author[0]) || 'U'}</div>
                    <div class="discord-msg-content">
                        <div class="discord-msg-header">
                            <span class="discord-msg-author" style="color:#fff">${msg.author || `User_${Math.floor(Math.random() * 99)}`}</span>
                            ${msg.role ? `<span class="discord-badge ${msg.role}">${msg.role.toUpperCase()}</span>` : ''}
                            <span class="discord-msg-time">${msg.timestamp || `Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}</span>
                        </div>
                        <div class="discord-msg-text">${msg.content || msg}</div>
                        ${msg.reactions?.length ? `<div class="discord-msg-reactions">${msg.reactions.map(r => `<span class="discord-reaction">${r} 1</span>`).join('')}</div>` : ''}
                    </div>
                </div>
                `).join('')}
            </div>
        </div>`;
    }
    else if (format === 'messenger') {
        html = `
        <div class="messenger-container">
            <div class="messenger-header">
                <div class="messenger-group-avatar">GH</div>
                <div class="messenger-header-info">
                    <div class="messenger-group-name">Group History 🌍</div>
                    <div class="messenger-active-status">Active now</div>
                </div>
                <div class="messenger-header-actions">
                    <div class="ms-icon">${icons.chat.call}</div>
                    <div class="ms-icon">${icons.chat.video}</div>
                    <div class="ms-icon">${icons.chat.info}</div>
                </div>
            </div>
            <div class="messenger-messages">
                <div class="messenger-msg incoming">
                    <div class="messenger-avatar-small">${(messages[0].author && messages[0].author[0]) || 'U'}</div>
                    <div class="messenger-bubble">${messages[0].content || messages[0]}</div>
                </div>
                ${messages.slice(1).map((msg, i) => {
            const side = msg.side || (i % 2 === 0 ? 'outgoing' : 'incoming');
            return `
                    <div class="messenger-msg ${side}">
                        ${side === 'incoming' ? `<div class="messenger-avatar-small">${(msg.author && msg.author[0]) || 'U'}</div>` : ''}
                        <div class="messenger-bubble">${msg.content || msg}</div>
                    </div>
                    `;
        }).join('')}
            </div>
        </div>`;
    }
    else if (format === 'tiktok') {
        const video = messages[0];
        html = `
        <div class="tiktok-container">
            <div class="tiktok-video">
                <div class="tiktok-ui-overlay">
                    <div class="tiktok-action-icon">
                        <div class="tiktok-avatar-small">${(video.author && video.author[0]) || 'U'}</div>
                        <div class="tiktok-plus">+</div>
                    </div>
                    <div class="tiktok-action-icon">${icons.tiktok.heart} <span class="tiktok-action-text">${formatNum(video.likes || 2500000)}</span></div>
                    <div class="tiktok-action-icon">${icons.tiktok.comment} <span class="tiktok-action-text">${formatNum(video.replies || 14200)}</span></div>
                    <div class="tiktok-action-icon">${icons.tiktok.bookmark} <span class="tiktok-action-text">84K</span></div>
                    <div class="tiktok-action-icon">${icons.tiktok.share} <span class="tiktok-action-text">32K</span></div>
                    <div class="tiktok-music-disc">
                        <div class="tiktok-note-anim">🎵</div>
                    </div>
                </div>
                <div class="tiktok-info">
                    <div class="tiktok-username">@${(video.author || 'historical_tea').toLowerCase().replace(/\s/g, '_')}</div>
                    <div class="tiktok-caption">${video.content || video} #history #drama #fyp</div>
                    <div class="tiktok-sound">
                        ${icons.tiktok.music} original sound - History Served Hot
                    </div>
                </div>
            </div>
            <div class="tiktok-comments">
                <div class="tiktok-comments-header">${formatNum(messages.length - 1)} comments <span style="float:right; cursor:pointer">❌</span></div>
                  ${messages.slice(1).map(msg => `
                <div class="tiktok-comment">
                    <div class="tiktok-comment-avatar">${(msg.author && msg.author[0]) || 'U'}</div>
                    <div class="tiktok-comment-content">
                        <div class="tiktok-comment-author">user${Math.floor(Math.random() * 99999)}</div>
                        <div class="tiktok-comment-text">${msg.content || msg}</div>
                        <div class="tiktok-comment-meta">
                            <span>${msg.timestamp || '2h ago'}</span>
                            <span style="cursor:pointer">Reply</span>
                        </div>
                    </div>
                    <div class="tiktok-comment-like">
                        ${icons.tiktok.heart}
                        <div style="font-size:10px;text-align:center;color:rgba(255,255,255,0.5)">${Math.floor(Math.random() * 100)}</div>
                    </div>
                </div>`).join('')}
            </div>
        </div>`;
    }
    else if (format === 'reality') {
        const showName = event.toUpperCase();
        const cameras = ['CAM A - WIDE', 'CAM B - CLOSE UP', 'CAM C - REACTION', 'DRONE - AERIAL'];
        const sfx = ['DRAMATIC STING', 'TENSION RISING', 'DUN DUN DUN', 'GASP SFX'];

        html = `
        <div class="reality-tv-wrapper">
            <div class="tv-frame">
                <div class="tv-network"><div class="tv-network-logo">📺</div>DRAMA TV</div>
                <div class="tv-live"><div class="tv-live-dot"></div>LIVE</div>
                <div class="tv-previously">
                    <div class="tv-previously-text">Previously on...</div>
                    <div class="tv-previously-title">${showName}</div>
                </div>
                <div class="tv-episode-bar">
                    <span>SEASON 1 • EPISODE ${Math.floor(Math.random() * 12) + 1}</span>
                    <span>${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}</span>
                </div>
                <div class="tv-content">`;

        messages.forEach((m, i) => {
            if (i % 2 === 0) {
                const cam = cameras[Math.floor(Math.random() * cameras.length)];
                const sound = sfx[Math.floor(Math.random() * sfx.length)];
                const hasConf = messages[i + 1];

                html += `
                    <div class="tv-scene">
                        <div class="tv-camera"><div class="tv-camera-icon"></div>${cam}</div>
                        <div class="tv-scene-desc">${m.content || ''}</div>
                        ${Math.random() > 0.5 ? `<div class="tv-sfx"><div class="tv-sfx-bars"><div class="tv-sfx-bar"></div><div class="tv-sfx-bar"></div><div class="tv-sfx-bar"></div><div class="tv-sfx-bar"></div></div>${sound}</div>` : ''}
                        ${m.author ? `
                        <div class="tv-lower-third">
                            <div class="tv-lower-third-bg">
                                <div class="tv-person-avatar">${m.author[0]}</div>
                                <div>
                                    <div class="tv-person-name">${m.author}</div>
                                    <div class="tv-person-title">${m.title || 'CAST MEMBER'}</div>
                                </div>
                            </div>
                        </div>` : ''}
                    </div>
                    ${hasConf ? `
                    <div class="tv-confessional">
                        <div class="tv-confessional-header">
                            <span class="tv-confessional-cam">REC</span>
                            <span class="tv-confessional-name">${messages[i + 1].author || 'CAST'}</span>
                        </div>
                        <div class="tv-confessional-text">${messages[i + 1].content || ''}</div>
                    </div>` : ''}
                    ${i === 4 ? `<div class="tv-dramatic-pause"><div class="tv-dramatic-pause-text">· · · DRAMATIC PAUSE · · ·</div></div>` : ''}
                    ${i === 6 ? `<div class="tv-commercial"><div class="tv-commercial-text">We'll be right back</div><div class="tv-commercial-logo">📺 DRAMA TV</div></div>` : ''}
                    `;
            }
        });

        html += `
                    <div class="tv-vote">
                        <div class="tv-vote-question">🗳️ WHO WAS RIGHT?</div>
                        <div class="tv-vote-options">
                            <div class="tv-vote-option">${messages[0]?.author || 'A'}<span class="tv-vote-percent">${30 + Math.floor(Math.random() * 40)}%</span></div>
                            <div class="tv-vote-option">${messages[2]?.author || 'B'}<span class="tv-vote-percent">${30 + Math.floor(Math.random() * 40)}%</span></div>
                        </div>
                    </div>
                </div>
                <div class="tv-tbc">
                    <div class="tv-tbc-text">To Be Continued...</div>
                    <div class="tv-tbc-next">Next Week on ${showName}</div>
                </div>
            </div>
        </div>`;
    }

    resultContent.innerHTML = html;
    resultSection.classList.add('show');
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function formatNum(n) {
    if (!n) return Math.floor(Math.random() * 999);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n;
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

function displayMockData(event) {
    const mock = [
        { author: "Caesar", handle: "@juliuscaesar", content: `Breaking: ${event} just happened and I cannot even rn 💀`, likes: 45000, retweets: 12000, replies: 3400, views: 890000, timestamp: "2h" },
        { author: "Brutus", handle: "@brutus_official", content: "bestie this is NOT what we discussed 😭😭😭", likes: 23000, retweets: 5600, replies: 1200, views: 340000, timestamp: "1h" },
        { author: "Cleopatra", handle: "@queencleo", content: "watching from Egypt like 👁️👄👁️ yall are messy", likes: 67000, retweets: 18000, replies: 4500, views: 1200000, timestamp: "1h" },
        { author: "Antony", handle: "@markantony", content: "not me getting dragged into this again 😩", likes: 12000, retweets: 3400, replies: 890, views: 230000, timestamp: "45m" },
        { author: "Senate", handle: "@romansenate", content: "📢 Official: we are looking into this matter", likes: 5600, retweets: 1200, replies: 8900, views: 450000, timestamp: "30m" },
        { author: "Plebeian", handle: "@avg_roman", content: "can someone explain I just got here 💀", likes: 89000, retweets: 23000, replies: 12000, views: 2300000, timestamp: "15m" }
    ];
    displayDrama(mock, selectedFormat, event);
}
