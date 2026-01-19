# ⚡ QUICK REFERENCE CARD - AI ULTRA v2.0

> **Për zhvillues që duan përgjigje të shpejta!**

---

## 📥 INSTALIMI (2 MINUTA)

```bash
# 1. Kopjo files
cp SYSTEM_PROMPT_V2_ULTIMATE.ts src/lib/ai/systemPrompt.ts
cp AIChatWidget_V2_ADVANCED.tsx src/components/ai/AIChatWidget.tsx
cp AI_BACKEND_V2_ULTRA.ts supabase/functions/ai-assistant/index.ts

# 2. Install deps
npm install framer-motion react-markdown lucide-react

# 3. Add to app
# src/App.tsx
import AIChatWidget from '@/components/ai/AIChatWidget';
<AIChatWidget />

# 4. Deploy backend
supabase functions deploy ai-assistant

# 5. Test
# Open app, click AI button, type "Përshëndetje!"
```

---

## 🎯 KOMANDA TË SHPEJTA

### Punëtorët

```
✅ "Shto 8 orë për Artin"
✅ "Paguaj Besën 1500 euro"
✅ "Sa ka punuar Drini këtë muaj?"
✅ "Krijo punëtor Alban, rrogë 2500€, pozicion developer"
✅ "Lista e punëtorëve"
```

### Faturat

```
✅ "Krijo faturë për ABC Shpk"
✅ "Faturë për XYZ: 5 laptop 1200€ + 10 mouse 25€"
✅ "Fatura me vonesë"
✅ "Lista e faturave të papaguara"
✅ "Dërgo faturën INV-2024-0123"
```

### Stoku

```
✅ "Shto 50 laptop në stok"
✅ "Sa ka në stok?"
✅ "Produktet me stok të ulët"
✅ "Krijo produkt iPhone 15 Pro, çmim 1299€"
```

### Analiza

```
✅ "Përmbledhje biznesi"
✅ "Sa kam fituar këtë muaj?"
✅ "Top 5 klientët"
✅ "Raport vjetor 2024"
```

---

## 🔧 KONFIGURIMI I SHPEJTË

### Ngjyra

```tsx
// src/components/ai/AIChatWidget.tsx (line ~50)
const colors = {
  primary: 'bg-blue-600',      // Change this
  accent: 'bg-green-500',      // And this
  gradient: 'from-purple-600 to-pink-600'  // And this
};
```

### Gjuha Default

```tsx
// src/components/ai/AIChatWidget.tsx (line ~80)
const [language, setLanguage] = useState('sq');  // sq, de, en, mk
```

### Model AI

```typescript
// supabase/functions/ai-assistant/index.ts (line ~200)
model: "anthropic/claude-3-7-sonnet-20250219"  // Change this
// Options: claude-3-haiku (fast), claude-3-opus (smart)
```

---

## 🐛 TROUBLESHOOTING (1 MINUTË)

| Problem | Fix |
|---------|-----|
| Widget nuk shfaqet | Check z-index: `className="z-[9999]"` |
| AI nuk përgjigjet | Run: `supabase functions logs ai-assistant` |
| Gabime në entity | Add logging: `console.log('[DEBUG]', entities)` |
| Slow response | Change model to `claude-3-haiku` |
| CORS error | Check Supabase dashboard → Edge Functions |

---

## 📝 SHEMBUJ TË SHPEJTË

### Add Work Hours
```
Input:  "Shto 8 orë për Artin sot"
Output: ✓ 8h — Arti Murati
        💡 Total sot: €200
        🎯 Next: "Paguaj Artin"
```

### Create Invoice
```
Input:  "Krijo faturë për ABC, 2 laptop 1500€"
Output: ✓ Fatura INV-2024-0123
        • ABC Shpk
        • 2× Laptop → €3,000
        • TVSH (18%) → €540
        • Total: €3,540
```

### Get Stats
```
Input:  "Përmbledhje biznesi"
Output: 📊 Përmbledhje Biznesi
        💰 FINANCAT:
        • Të ardhura: €127,450
        • Cash flow: HEALTHY ✓
        📈 Trend: +15%
```

---

## 🎨 CUSTOMIZATION GUIDE

### Tone

```typescript
// System prompt (line ~100)
const TONE = 'professional';  // professional | friendly | concise
```

### Features

```tsx
// Enable/disable features
const features = {
  voiceInput: false,        // Voice recognition
  markdown: true,           // Markdown rendering
  suggestions: true,        // Smart suggestions
  analytics: true,          // Performance tracking
  feedback: true,           // User feedback
};
```

### Thresholds

```typescript
// When to warn user
const THRESHOLDS = {
  lowStock: 10,             // Warn if < 10 items
  overdueInvoice: 7,        // Warn if > 7 days late
  highPayment: 5000,        // Confirm if > €5,000
};
```

---

## 📊 PERFORMANCE CHEATSHEET

### Optimize Database Queries

```typescript
// ❌ BAD: Fetch all
const invoices = await supabase.from('invoices').select('*');

// ✅ GOOD: Fetch limited
const invoices = await supabase
  .from('invoices')
  .select('id, invoice_number, total')
  .limit(50);
```

### Cache Responses

```typescript
const cache = new Map();
function getCached(key: string) {
  return cache.get(key) || null;
}
```

### Debounce Input

```typescript
const debouncedInput = useDebounce(input, 500);
```

---

## 🔐 SECURITY CHECKLIST

- [ ] API keys në environment variables (✅ NEVER hardcode)
- [ ] User authentication për çdo request
- [ ] Rate limiting (1 request/second per user)
- [ ] Input sanitization
- [ ] SQL injection protection (✅ Supabase handles this)
- [ ] CORS properly configured

---

## 📦 DEPLOYMENT CHECKLIST

### Before Deploy

- [ ] Run tests: `npm run test`
- [ ] Check bundle size: `npm run build`
- [ ] Verify environment variables
- [ ] Test edge function locally
- [ ] Check database migrations

### Deploy

```bash
# 1. Build frontend
npm run build

# 2. Deploy edge function
supabase functions deploy ai-assistant

# 3. Set secrets
supabase secrets set LOVABLE_API_KEY=your_key

# 4. Test production
curl https://your-project.supabase.co/functions/v1/ai-assistant \
  -d '{"message":"test","userId":"test"}'
```

### After Deploy

- [ ] Monitor logs: `supabase functions logs ai-assistant`
- [ ] Check error rate
- [ ] Test major features
- [ ] Monitor performance
- [ ] Get user feedback

---

## 🎯 BEST PRACTICES

### DO ✅

```typescript
✅ Use TypeScript everywhere
✅ Add error boundaries
✅ Log important events
✅ Test edge cases
✅ Keep system prompt updated
✅ Monitor performance
✅ Get user feedback
✅ Document changes
```

### DON'T ❌

```typescript
❌ Hardcode API keys
❌ Ignore error handling
❌ Fetch all database records
❌ Block UI thread
❌ Skip testing
❌ Ignore user feedback
❌ Deploy without testing
```

---

## 📚 FILE LOCATIONS

```
Project Structure:
├── src/
│   ├── lib/
│   │   └── ai/
│   │       └── systemPrompt.ts         ← SYSTEM_PROMPT_V2_ULTIMATE.ts
│   └── components/
│       └── ai/
│           └── AIChatWidget.tsx        ← AIChatWidget_V2_ADVANCED.tsx
│
└── supabase/
    └── functions/
        └── ai-assistant/
            ├── index.ts                 ← AI_BACKEND_V2_ULTRA.ts
            └── systemPrompt.ts          ← SYSTEM_PROMPT_V2_ULTIMATE.ts
```

---

## 🆘 QUICK HELP

### Widget not showing?

```tsx
// Check if imported
import AIChatWidget from '@/components/ai/AIChatWidget';

// Check if rendered
<AIChatWidget />

// Check z-index
className="fixed z-[9999] bottom-4 right-4"
```

### AI not responding?

```bash
# Check logs
supabase functions logs ai-assistant --tail

# Check secrets
supabase secrets list

# Test locally
supabase functions serve ai-assistant
```

### Slow performance?

```typescript
// Use faster model
model: "anthropic/claude-3-haiku-20240307"

// Limit database queries
.limit(50)

// Add caching
const cache = new Map();
```

---

## 📞 SUPPORT

```
📖 Full Guide:      INTEGRATION_GUIDE_COMPLETE.md
🆕 What's New:      WHATS_NEW_V2.md
📘 README:          README.md
🔍 This Card:       QUICK_REFERENCE.md
```

---

## 💡 TIPS & TRICKS

### Tip 1: Multi-language Support

```
"Add 8 ore për Art" → Works! (EN + SQ)
"Füge 8 orë für Peter" → Works! (DE + SQ)
```

### Tip 2: Context Awareness

```
User: "Shto 8 orë për Artin"
AI: ✓ Done
User: "Po për Besën?"
AI: ✓ 8h për Besën (remembers context!)
```

### Tip 3: Fuzzy Matching

```
"Shto orë për Art" → Finds "Arti Murati"
"Faturë për ABC" → Finds "ABC Shpk"
```

### Tip 4: Smart Suggestions

```
AI always suggests next steps:
"✓ Done. Next: [Suggestion 1] [Suggestion 2]"
```

---

## 🎓 LEARNING PATH

1. **Start:** Read README.md (10 min)
2. **Install:** Follow Quick Start (5 min)
3. **Explore:** Try sample commands (10 min)
4. **Customize:** Change colors/language (5 min)
5. **Advanced:** Read Integration Guide (30 min)
6. **Master:** Read full source code (2 hours)

---

```
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║  ⚡ QUICK REFERENCE v2.0                                         ║
║                                                                  ║
║  For when you need answers NOW!                                 ║
║                                                                  ║
║  Built with ❤️ & 🧠 by AI Ultra Team                           ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
```

**Updated:** January 2024  
**Version:** 2.0.0 Ultra-Intelligent  
**Status:** 🟢 Production Ready
