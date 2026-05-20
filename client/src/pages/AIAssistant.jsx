import { useState, useRef, useEffect } from 'react'
import {
  Bot,
  Send,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  Lightbulb,
  FileText,
  MessageSquare,
} from 'lucide-react'
import useFilingStore from '../store/filingStore'
import { FILING_MODES } from '../config/constants'

const suggestedPrompts = [
  { icon: AlertTriangle, text: 'Explain my AIS mismatches', category: 'reconciliation' },
  { icon: Lightbulb, text: 'Suggest tax-saving deductions', category: 'optimization' },
  { icon: FileText, text: 'Compare old vs new regime for me', category: 'computation' },
  { icon: HelpCircle, text: 'What documents am I missing?', category: 'documents' },
  { icon: AlertTriangle, text: 'Explain notice u/s 143(1)', category: 'notices' },
  { icon: Sparkles, text: 'Summarize my filing status', category: 'summary' },
]

function ChatMessage({ message }) {
  return (
    <div className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      {message.role === 'assistant' && (
        <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center shrink-0">
          <Bot size={16} className="text-purple-600" />
        </div>
      )}
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
          message.role === 'user'
            ? 'bg-blue-600 text-white'
            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        {message.disclaimer && (
          <p className="text-xs mt-2 opacity-70 italic">
            {message.disclaimer}
          </p>
        )}
      </div>
    </div>
  )
}

export default function AIAssistant() {
  const { filingMode } = useFilingStore()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I'm your AI Tax Assistant. I can help you with:

• Explaining AIS/26AS mismatches
• Suggesting tax-saving deductions
• Comparing old vs new regime
• Identifying missing documents
• Explaining tax notices
• Summarizing your filing

How can I assist you today?`,
      disclaimer: 'AI suggestions are for guidance only. Always verify with a qualified CA before filing.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (text = input) => {
    if (!text.trim()) return

    const userMessage = { role: 'user', content: text }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    // Simulate AI response (in production, this calls OpenAI API via backend)
    setTimeout(() => {
      let response = ''
      if (text.toLowerCase().includes('mismatch')) {
        response = `Based on your AIS reconciliation, I found 3 key mismatches:

1. **Bank Interest (FD) - SBI**: Rs. 12,000 gap
   - AIS shows Rs. 42,000, you declared Rs. 30,000
   - This likely includes accrued interest on your FD that matured in March 2026

2. **Dividend Income - HDFC MF**: Rs. 8,500 undeclared
   - This appears to be dividend from your mutual fund holdings
   - Should be declared under "Income from Other Sources"

3. **Capital Gains - Zerodha**: Rs. 30,000 gap
   - AIS shows Rs. 1,80,000 vs your Rs. 1,50,000
   - Please check for any intraday trades classified as STCG

**Risk Level**: Medium. Undeclared income of Rs. 50,500 may trigger a notice under Section 143(1)(a).

**Recommendation**: Update your return to include all income items as per AIS before filing.`
      } else if (text.toLowerCase().includes('regime') || text.toLowerCase().includes('compare')) {
        response = `**Regime Comparison for Your Profile:**

| Parameter | Old Regime | New Regime |
|-----------|-----------|-----------|
| Gross Income | Rs. 12,80,000 | Rs. 12,80,000 |
| Deductions | Rs. 2,95,000 | Rs. 75,000 |
| Taxable Income | Rs. 9,85,000 | Rs. 12,05,000 |
| Tax | Rs. 1,12,500 | Rs. 80,250 |
| Cess | Rs. 4,500 | Rs. 3,210 |
| **Total Tax** | **Rs. 1,17,000** | **Rs. 83,460** |

**Recommendation**: The **New Regime** saves you Rs. 33,540 this year.

Note: This considers your 80C (Rs. 1.5L), 80D (Rs. 25K), NPS (Rs. 50K), and standard deduction.`
      } else if (text.toLowerCase().includes('deduction') || text.toLowerCase().includes('saving')) {
        response = `Based on your income profile, here are tax-saving suggestions:

**Currently Utilized:**
✅ Section 80C - Rs. 1,50,000 (maxed out)
✅ Section 80D - Rs. 25,000
✅ NPS 80CCD(1B) - Rs. 50,000

**Missed Opportunities:**
💡 **Section 80D for Parents**: Claim up to Rs. 50,000 if parents are senior citizens
💡 **Section 80E**: If you have education loan interest
💡 **Home Loan Principal**: Up to Rs. 1.5L under 80C (already maxed)
💡 **Home Loan Interest**: Up to Rs. 2L under Section 24

**Note**: These deductions apply only under Old Regime. Under New Regime, your current approach is already optimal.`
      } else {
        response = `I'd be happy to help with that. Based on your current filing data:

• Filing Status: In Progress (AY 2026-27)
• Documents Uploaded: 6/8 recommended
• Validation Issues: 2 errors, 3 warnings
• Estimated Tax: Rs. 83,460 (New Regime)

Is there anything specific you'd like me to explain or help with?`
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response,
          disclaimer: 'This is AI-generated guidance. Please verify all calculations and consult your CA before filing.',
        },
      ])
      setLoading(false)
    }, 1500)
  }

  // If not in AI mode, show locked state
  if (filingMode !== FILING_MODES.AI_ASSISTED) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
          <Bot size={32} className="text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          AI Assistant is Disabled
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-md">
          Switch to <strong>AI Assisted Mode</strong> from the header toggle to enable
          the AI tax assistant. The platform works fully in Standard Mode without AI.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bot size={24} className="text-purple-600" />
            AI Tax Assistant
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Powered by AI — always verify before filing
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs font-medium text-green-700 dark:text-green-300">Online</span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-2">
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} message={msg} />
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Bot size={16} className="text-purple-600" />
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompts */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt.text)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-xs text-slate-700 dark:text-slate-300 hover:border-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
              >
                <prompt.icon size={12} className="text-purple-500" />
                {prompt.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about your tax filing..."
          className="flex-1 px-3 py-2 text-sm bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="p-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white rounded-lg transition-colors"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
