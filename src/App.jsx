import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Wand2,
  Bookmark,
  History,
  Settings,
  Mail,
  BookmarkCheck,
  CheckCircle2,
  Zap,
  Clock,
  Edit3,
  Upload,
  Briefcase,
  Smile,
  Scissors,
  Target,
  Cpu,
  MailOpen,
  Copy,
  RefreshCw,
  Trash2,
  Search,
  KeyRound,
  Eye,
  EyeOff,
  HelpCircle,
  ExternalLink,
  AlertTriangle,
  Info,
  BookmarkX
} from 'lucide-react';
import './App.css';

export default function App() {
  // --- STATE VARIABLES ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTone, setSelectedTone] = useState('formal');
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
  const [history, setHistory] = useState(JSON.parse(localStorage.getItem('email_history')) || []);
  const [savedReplies, setSavedReplies] = useState(JSON.parse(localStorage.getItem('saved_replies')) || []);
  
  const [emailInput, setEmailInput] = useState('');
  const [generatedReply, setGeneratedReply] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentGeneration, setCurrentGeneration] = useState(null);
  
  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals & Popups
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [templateSubject, setTemplateSubject] = useState('');
  const [activeHistoryItem, setActiveHistoryItem] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Custom Toast Notifications
  const [toasts, setToasts] = useState([]);

  // --- EFFECT SYNC TO LOCAL STORAGE ---
  useEffect(() => {
    localStorage.setItem('email_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('saved_replies', JSON.stringify(savedReplies));
  }, [savedReplies]);

  // --- UTILITY: TOAST MANAGER ---
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Automatically remove after 3.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  // --- API KEY CONFIGURATION ---
  const handleSaveApiKey = () => {
    if (!apiKey.trim()) {
      showToast('Please enter a valid API Key', 'error');
      return;
    }
    localStorage.setItem('gemini_api_key', apiKey.trim());
    showToast('API Key saved successfully!', 'success');
  };

  const handleTestApiKey = async () => {
    if (!apiKey.trim()) {
      showToast('Please enter an API Key first', 'error');
      return;
    }
    showToast('Testing connection...', 'info');
    
    try {
      const testUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;
      const response = await fetch(testUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Hello, respond with only one word: Connected' }] }]
        })
      });
      
      if (response.ok) {
        showToast('Connection successful! Gemini API is active.', 'success');
        localStorage.setItem('gemini_api_key', apiKey.trim());
      } else {
        const errData = await response.json();
        console.error(errData);
        showToast('API Key invalid. Check console.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to connect. Check internet connection.', 'error');
    }
  };

  // --- FILE UPLOADER ---
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setEmailInput(e.target.result);
      showToast('Email text file loaded successfully!', 'success');
    };
    reader.readAsText(file);
  };

  // --- AI GENERATION ENGINE (GEMINI API) ---
  const handleGenerateReply = async () => {
    // 1. Verify key
    if (!apiKey.trim()) {
      showToast('Please configure a Gemini API key in Settings first.', 'error');
      setActiveTab('settings');
      return;
    }

    // 2. Verify input
    if (!emailInput.trim()) {
      showToast('Please paste or upload an email to respond to.', 'error');
      return;
    }

    setIsLoading(true);
    setGeneratedReply('');
    
    // 3. Prompt Engineering Guidelines
    let toneInstruction = '';
    switch (selectedTone) {
      case 'formal':
        toneInstruction = `
        Respond to the email in a highly professional, polite, and business-formal tone.
        - Address the sender properly.
        - Use sophisticated vocabulary and structured paragraphs.
        - Ensure greetings and sign-offs are polite and traditional (e.g., "Dear [Name]", "Best regards").
        `;
        break;
      case 'friendly':
        toneInstruction = `
        Respond to the email in a warm, friendly, and enthusiastic tone.
        - Sound positive, approachable, and cooperative (like a supportive colleague).
        - Use warm greetings (e.g., "Hi [Name]", "Hope you are having a great week!").
        - Use supportive closing remarks.
        `;
        break;
      case 'short':
        toneInstruction = `
        Respond to the email in an extremely concise, brief, and to-the-point manner.
        - Cut out any unnecessary explanations or fluff.
        - Keep the entire response under 3-4 clear sentences.
        - Direct, action-oriented, and immediately clear.
        `;
        break;
      case 'persuasive':
        toneInstruction = `
        Respond to the email in a highly persuasive, convincing, and confident tone.
        - Frame the reply to highlight benefits and value propositions.
        - Use strong, action-oriented verbs.
        - Provide a clear call-to-action (CTA) stating exactly what the next step should be.
        `;
        break;
    }

    const prompt = `
    You are an expert AI email assistant.
    Your task is to write a reply to the email provided below.
    
    Tone Guidelines:
    ${toneInstruction}
    
    Formatting Guidelines:
    - Write only the body of the reply email. Do not include subject lines unless relevant.
    - If placeholders like names, dates, or details are needed, enclose them in square brackets like [Your Name] or [Date].
    
    --- ORIGINAL EMAIL START ---
    ${emailInput}
    --- ORIGINAL EMAIL END ---
    
    Provide the complete reply email below:
    `;

    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0 || !data.candidates[0].content) {
        throw new Error("Invalid API response format received.");
      }

      const replyText = data.candidates[0].content.parts[0].text.trim();
      
      // Update UI Output
      setGeneratedReply(replyText);
      
      // Keep generation state
      const genObj = {
        originalEmail: emailInput,
        generatedReply: replyText,
        tone: selectedTone,
        date: new Date().toLocaleString()
      };
      setCurrentGeneration(genObj);
      
      // Add to Database: History Log
      setHistory((prev) => [genObj, ...prev]);
      showToast('Reply generated successfully!', 'success');

    } catch (error) {
      console.error(error);
      showToast('Generation failed. Verify API Key or connection.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // --- UTILITIES: COPY & TEMPLATES ---
  const handleCopyText = (text, successMsg = 'Copied to clipboard!') => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => showToast(successMsg, 'success'))
      .catch((err) => {
        console.error(err);
        showToast('Failed to copy text.', 'error');
      });
  };

  const handleOpenSaveModal = () => {
    if (!currentGeneration) return;
    setTemplateSubject(`Reply Template (${currentGeneration.tone.toUpperCase()})`);
    setShowSaveModal(true);
  };

  const handleSaveTemplate = () => {
    if (!currentGeneration) return;
    
    const subjectLabel = templateSubject.trim() || 'Untitled Template';
    const newTemplate = {
      subject: subjectLabel,
      replyContent: currentGeneration.generatedReply,
      tone: currentGeneration.tone,
      date: new Date().toLocaleDateString()
    };

    setSavedReplies((prev) => [newTemplate, ...prev]);
    setShowSaveModal(false);
    showToast('Saved as templates!', 'success');
  };

  const handleDeleteTemplate = (index) => {
    if (window.confirm('Are you sure you want to delete this saved reply template?')) {
      setSavedReplies((prev) => prev.filter((_, i) => i !== index));
      showToast('Template deleted.', 'info');
    }
  };

  const handleDeleteHistoryItem = (index) => {
    if (window.confirm('Delete this history log entry?')) {
      setHistory((prev) => prev.filter((_, i) => i !== index));
      showToast('History entry deleted.', 'info');
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to CLEAR the entire history log? This cannot be undone.')) {
      setHistory([]);
      showToast('All history logs cleared.', 'info');
    }
  };

  // --- CALCULATE STATS FOR DASHBOARD ---
  const totalCount = history.length;
  const savedCount = savedReplies.length;
  const saveRate = totalCount > 0 ? Math.round((savedCount / totalCount) * 100) : 0;

  // Filter templates by search query
  const filteredTemplates = savedReplies.filter((item) =>
    item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.replyContent.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo-icon">
            <Sparkles />
          </div>
          <h2>Zenith<span>Mail AI</span></h2>
        </div>
        
        <nav className="sidebar-menu">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard />
            <span>Dashboard</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'generator' ? 'active' : ''}`}
            onClick={() => setActiveTab('generator')}
          >
            <Wand2 />
            <span>AI Generator</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            <Bookmark />
            <span>Saved Replies</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History />
            <span>History</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings />
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="api-status-pill">
            <span className={`status-dot ${apiKey ? 'online' : 'offline'}`}></span>
            <span className="status-text">
              {apiKey ? 'API Key Configured' : 'API Key Missing'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <div className="header-title">
            <h1>
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'generator' && 'AI Generator'}
              {activeTab === 'saved' && 'Saved Replies'}
              {activeTab === 'history' && 'History Log'}
              {activeTab === 'settings' && 'Settings'}
            </h1>
            <p>
              {activeTab === 'dashboard' && 'Welcome back! Here is your AI email assistant overview.'}
              {activeTab === 'generator' && 'Paste an email, select a tone, and let Zenith AI write a professional reply.'}
              {activeTab === 'saved' && 'Access and manage your custom email reply templates.'}
              {activeTab === 'history' && 'A complete list of previously generated email responses.'}
              {activeTab === 'settings' && 'Configure your Gemini API key and application settings.'}
            </p>
          </div>
          <div className="header-actions">
            <button className="quick-gen-btn" onClick={() => setActiveTab('generator')}>
              <Sparkles size={16} /> New Reply
            </button>
          </div>
        </header>

        {/* --- DASHBOARD VIEW --- */}
        {activeTab === 'dashboard' && (
          <div className="tab-content active">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <Mail />
                </div>
                <div className="stat-details">
                  <h3>Total Generated</h3>
                  <p className="stat-value">{totalCount}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon blue">
                  <BookmarkCheck />
                </div>
                <div className="stat-details">
                  <h3>Saved Templates</h3>
                  <p className="stat-value">{savedCount}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon green">
                  <CheckCircle2 />
                </div>
                <div className="stat-details">
                  <h3>Saved Rate</h3>
                  <p className="stat-value">{saveRate}%</p>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              {/* Quick Start Card */}
              <div className="dashboard-panel glass-card">
                <div className="panel-header">
                  <h3><Zap /> Quick Draft</h3>
                </div>
                <div className="panel-body">
                  <p>Need to reply to an email quickly? Jump directly into the AI Generator workspace to draft responses in Formal, Friendly, Concise, or Persuasive tones.</p>
                  <button className="primary-btn" onClick={() => setActiveTab('generator')}>
                    Go to AI Generator <Sparkles size={14} />
                  </button>
                </div>
              </div>

              {/* Recent Activity Card */}
              <div className="dashboard-panel glass-card">
                <div className="panel-header">
                  <h3><Clock /> Recent Activity</h3>
                </div>
                <div className="panel-body list-body">
                  {history.length === 0 ? (
                    <div className="empty-state">
                      <p>No recent activity. Generate your first email reply!</p>
                    </div>
                  ) : (
                    history.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="recent-item">
                        <div className="recent-item-info">
                          <h4>{item.originalEmail.substring(0, 40)}...</h4>
                          <p>{item.date}</p>
                        </div>
                        <span className={`tone-badge ${item.tone}`}>{item.tone}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- AI GENERATOR VIEW --- */}
        {activeTab === 'generator' && (
          <div className="tab-content active">
            <div className="generator-layout">
              {/* Input Section */}
              <div className="generator-input-panel glass-card">
                <div className="input-header">
                  <h3><Edit3 /> Original Email</h3>
                  <div className="file-upload-wrapper">
                    <label htmlFor="file-upload" className="file-upload-label">
                      <Upload /> Upload Text File
                    </label>
                    <input 
                      type="file" 
                      id="file-upload" 
                      accept=".txt" 
                      onChange={handleFileUpload} 
                    />
                  </div>
                </div>
                <div className="input-body">
                  <textarea 
                    id="email-input" 
                    placeholder="Paste the email you received here..."
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                  />
                  
                  <div className="tone-selector">
                    <h4>Select Tone</h4>
                    <div className="tone-grid">
                      <button 
                        className={`tone-btn ${selectedTone === 'formal' ? 'active' : ''}`} 
                        id="tone-formal" 
                        onClick={() => setSelectedTone('formal')}
                      >
                        <Briefcase />
                        <span>Formal</span>
                      </button>
                      <button 
                        className={`tone-btn ${selectedTone === 'friendly' ? 'active' : ''}`} 
                        id="tone-friendly" 
                        onClick={() => setSelectedTone('friendly')}
                      >
                        <Smile />
                        <span>Friendly</span>
                      </button>
                      <button 
                        className={`tone-btn ${selectedTone === 'short' ? 'active' : ''}`} 
                        id="tone-short" 
                        onClick={() => setSelectedTone('short')}
                      >
                        <Scissors />
                        <span>Concise</span>
                      </button>
                      <button 
                        className={`tone-btn ${selectedTone === 'persuasive' ? 'active' : ''}`} 
                        id="tone-persuasive" 
                        onClick={() => setSelectedTone('persuasive')}
                      >
                        <Target />
                        <span>Persuasive</span>
                      </button>
                    </div>
                  </div>

                  <button 
                    id="generate-btn" 
                    className="generate-cta-btn" 
                    onClick={handleGenerateReply}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Generating...' : <><Sparkles size={16} /> Generate AI Reply</>}
                  </button>
                </div>
              </div>

              {/* Output Section */}
              <div className="generator-output-panel glass-card">
                <div className="output-header">
                  <h3><Cpu /> Generated Reply</h3>
                  {generatedReply && (
                    <div className="output-actions">
                      <button className="action-btn" title="Copy to Clipboard" onClick={() => handleCopyText(generatedReply)}>
                        <Copy /> Copy
                      </button>
                      <button className="action-btn" title="Save as Template" onClick={handleOpenSaveModal}>
                        <Bookmark /> Save
                      </button>
                      <button className="action-btn" title="Regenerate" onClick={handleGenerateReply}>
                        <RefreshCw /> Regenerate
                      </button>
                    </div>
                  )}
                </div>
                <div className="output-body">
                  {!isLoading && !generatedReply && (
                    <div className="output-placeholder">
                      <div className="placeholder-icon">
                        <MailOpen />
                      </div>
                      <p>Your professionally generated reply will appear here.</p>
                      <span>Paste an email on the left, choose a tone, and click "Generate AI Reply".</span>
                    </div>
                  )}
                  {isLoading && (
                    <div className="loading-state">
                      <div className="spinner"></div>
                      <p>Zenith AI is crafting your reply...</p>
                      <span className="spinner-tip">Applying tone templates & constraints</span>
                    </div>
                  )}
                  {!isLoading && generatedReply && (
                    <div className="output-content" contentEditable="true" suppressContentEditableWarning={true}>
                      {generatedReply}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- SAVED REPLIES VIEW --- */}
        {activeTab === 'saved' && (
          <div className="tab-content active">
            <div className="saved-search-bar glass-card">
              <div className="search-input-wrapper">
                <Search />
                <input 
                  type="text" 
                  placeholder="Search templates by subject or content..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            
            {filteredTemplates.length === 0 ? (
              <div className="glass-card empty-state">
                <BookmarkX size={48} style={{ marginBottom: '12px', color: 'var(--text-muted)' }} />
                <p>{searchQuery ? 'No templates match your search.' : 'No saved templates yet. Generate and save replies!'}</p>
              </div>
            ) : (
              <div className="saved-replies-grid">
                {filteredTemplates.map((item, idx) => (
                  <div key={idx} className="glass-card template-card">
                    <div className="template-card-header">
                      <h4>{item.subject}</h4>
                      <span className={`tone-badge ${item.tone}`}>{item.tone}</span>
                    </div>
                    <div className="template-card-body">{item.replyContent}</div>
                    <div className="template-card-footer">
                      <span>Saved on {item.date}</span>
                      <div className="template-actions">
                        <button title="Copy Template" onClick={() => handleCopyText(item.replyContent, 'Template copied!')}>
                          <Copy />
                        </button>
                        <button className="delete" title="Delete Template" onClick={() => handleDeleteTemplate(idx)}>
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- HISTORY VIEW --- */}
        {activeTab === 'history' && (
          <div className="tab-content active">
            <div className="history-controls glass-card">
              <h3><History /> Email Log</h3>
              {history.length > 0 && (
                <button className="danger-btn" onClick={handleClearHistory}>
                  <Trash2 /> Clear Log
                </button>
              )}
            </div>
            <div className="history-table-wrapper glass-card">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Original Email Preview</th>
                    <th>Tone</th>
                    <th>Generated Reply Preview</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="empty-state" style={{ textAlign: 'center' }}>
                        No history log entries. Generate replies in the AI Generator first.
                      </td>
                    </tr>
                  ) : (
                    history.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.date}</td>
                        <td><div className="table-preview">{item.originalEmail}</div></td>
                        <td><span className={`tone-badge ${item.tone}`}>{item.tone}</span></td>
                        <td><div className="table-preview">{item.generatedReply}</div></td>
                        <td>
                          <div className="history-actions">
                            <button 
                              className="action-btn" 
                              style={{ padding: '4px 8px', fontSize: '11px' }} 
                              onClick={() => setActiveHistoryItem({ ...item, index: idx })}
                            >
                              View
                            </button>
                            <button 
                              className="secondary-btn" 
                              style={{ padding: '4px 8px', fontSize: '11px', borderColor: 'rgba(239,68,68,0.2)', color: '#f87171' }} 
                              onClick={() => handleDeleteHistoryItem(idx)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- SETTINGS VIEW --- */}
        {activeTab === 'settings' && (
          <div className="tab-content active">
            <div className="settings-layout">
              <div className="settings-panel glass-card">
                <h3><KeyRound /> API Configuration</h3>
                <p className="settings-hint">Your API key is stored securely in your local browser storage and is sent directly to Google's Gemini API.</p>
                
                <div className="form-group">
                  <label htmlFor="api-key-input">Gemini API Key</label>
                  <div className="api-key-input-wrapper">
                    <input 
                      type={showPassword ? 'text' : 'password'} 
                      id="api-key-input" 
                      placeholder="AIzaSy..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                    />
                    <button 
                      type="button" 
                      className="toggle-password" 
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </div>
                
                <div className="settings-actions">
                  <button className="primary-btn" onClick={handleSaveApiKey}>Save API Key</button>
                  <button className="secondary-btn" onClick={handleTestApiKey}>Test Connection</button>
                </div>
              </div>

              <div className="settings-panel glass-card">
                <h3><HelpCircle /> Setup Instructions</h3>
                <div className="help-steps">
                  <div className="help-step">
                    <span className="step-num">1</span>
                    <div className="step-desc">
                      <h4>Get a free API Key</h4>
                      <p>Go to <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">Google AI Studio <ExternalLink size={12} /></a> and click <strong>Get API Key</strong>.</p>
                    </div>
                  </div>
                  <div className="help-step">
                    <span className="step-num">2</span>
                    <div className="step-desc">
                      <h4>Paste and Save</h4>
                      <p>Paste the copied key in the input field on the left and click <strong>Save API Key</strong>.</p>
                    </div>
                  </div>
                  <div className="help-step">
                    <span className="step-num">3</span>
                    <div className="step-desc">
                      <h4>Start Generating</h4>
                      <p>Go to the <strong>AI Generator</strong> tab, paste an email, choose a tone, and get replies instantly!</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- MODALS --- */}
      {/* Save Template Modal */}
      <div className={`modal-overlay ${showSaveModal ? 'active' : ''}`}>
        <div className="modal-content glass-card">
          <div className="modal-header">
            <h3>Save to Templates</h3>
            <button className="close-modal-btn" onClick={() => setShowSaveModal(false)}>&times;</button>
          </div>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="template-subject">Template Label / Subject Name</label>
              <input 
                type="text" 
                id="template-subject" 
                placeholder="e.g., Client Decline, Meeting Request Reply"
                value={templateSubject}
                onChange={(e) => setTemplateSubject(e.target.value)}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button className="secondary-btn" onClick={() => setShowSaveModal(false)}>Cancel</button>
            <button className="primary-btn" onClick={handleSaveTemplate}>Save Template</button>
          </div>
        </div>
      </div>

      {/* View History Detail Modal */}
      {activeHistoryItem && (
        <div className="modal-overlay active">
          <div className="modal-content detail-modal glass-card">
            <div className="modal-header">
              <h3>Email Log Details</h3>
              <button className="close-modal-btn" onClick={() => setActiveHistoryItem(null)}>&times;</button>
            </div>
            <div className="modal-body details-grid">
              <div className="detail-box">
                <h4>Original Email</h4>
                <div className="detail-text">{activeHistoryItem.originalEmail}</div>
              </div>
              <div className="detail-box">
                <h4>Generated Reply (<span className={`tone-badge ${activeHistoryItem.tone}`}>{activeHistoryItem.tone}</span>)</h4>
                <div className="detail-text">{activeHistoryItem.generatedReply}</div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="secondary-btn" onClick={() => setActiveHistoryItem(null)}>Close</button>
              <button 
                className="primary-btn" 
                onClick={() => handleCopyText(activeHistoryItem.generatedReply, 'Reply copied from log!')}
              >
                Copy Reply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'success' && <CheckCircle2 />}
            {toast.type === 'error' && <AlertTriangle />}
            {toast.type === 'info' && <Info />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
