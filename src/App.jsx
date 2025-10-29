
import React, { useState } from 'react'

const AGE_GROUPS = [
  { id: '4-6', label: 'Cycle 1 — Découverte' },
  { id: '7-9', label: 'Cycle 2 — Calcul & logique' },
  { id: '10-12', label: 'Cycle 3 — Problèmes & géométrie' },
  { id: '13-15', label: 'Cycle 4 — Préparation secondaire' }
]

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function genQuestions(ageId, count) {
  const q = []
  for (let i = 0; i < count; i++) {
    if (ageId === '4-6') {
      const a = Math.floor(Math.random()*8)+1
      const b = Math.floor(Math.random()*5)
      const correct = a + b
      const choices = shuffle([correct, correct+1, Math.max(0, correct-1)])
      q.push({ id: ageId+'-'+i, prompt: `${a} + ${b} = ?`, choices, correctIndex: choices.indexOf(correct), explanation: `Commence à ${a} puis ajoute ${b}. Ça donne ${correct}.` })
    } else if (ageId === '7-9') {
      const a = Math.floor(Math.random()*50)+1
      const b = Math.floor(Math.random()*a)
      const correct = a - b
      const choices = shuffle([correct, correct+1, Math.max(0, correct-2)])
      q.push({ id: ageId+'-'+i, prompt: `${a} - ${b} = ?`, choices, correctIndex: choices.indexOf(correct), explanation: `Soustrais ${b} de ${a} pour obtenir ${correct}.` })
    } else if (ageId === '10-12') {
      const a = Math.floor(Math.random()*12)+2
      const b = Math.floor(Math.random()*12)+2
      const correct = a*b
      const choices = shuffle([correct, correct+Math.floor(Math.random()*5)+1, Math.max(1, correct- (Math.floor(Math.random()*5)+1))])
      q.push({ id: ageId+'-'+i, prompt: `${a} × ${b} = ?`, choices, correctIndex: choices.indexOf(correct), explanation: `Multiplie ${a} par ${b} → ${correct}.` })
    } else {
      const base = Math.floor(Math.random()*20)+5
      const haut = Math.floor(Math.random()*10)+1
      const area = (base*haut)/2
      const choices = shuffle([area, area+3, Math.max(1, area-2)])
      q.push({ id: ageId+'-'+i, prompt: `Aire triangle base ${base} hauteur ${haut} = ?`, choices, correctIndex: choices.indexOf(area), explanation: `Aire = (base×hauteur)/2 = ${area}.` })
    }
  }
  return q
}

const BANK = {
  '4-6': genQuestions('4-6', 220),
  '7-9': genQuestions('7-9', 260),
  '10-12': genQuestions('10-12', 260),
  '13-15': genQuestions('13-15', 260)
}

function Logo() {
  return (
    <div style={{display:'flex',alignItems:'center',gap:10}}>
      <svg width="48" height="48" viewBox="0 0 64 64" aria-hidden>
        <rect x="2" y="10" width="50" height="44" rx="6" fill="#dff3ff"></rect>
        <path d="M14 46 L30 14 L38 18 L22 50 Z" fill="#ffcc80"></path>
        <circle cx="46" cy="18" r="6" fill="#ffd54f"></circle>
      </svg>
      <div>
        <div style={{fontSize:18,fontWeight:700}}>Mathéfacile</div>
        <div style={{fontSize:11,color:'#666'}}>Apprendre les maths avec plaisir</div>
      </div>
    </div>
  )
}

export default function App() {
  const [page, setPage] = useState('home')
  const [ageGroup, setAgeGroup] = useState('7-9')
  const [numQ, setNumQ] = useState(20)
  const [quiz, setQuiz] = useState([])
  const [answers, setAnswers] = useState({})
  const [results, setResults] = useState(null)

  function startQuiz() {
    const pool = BANK[ageGroup] || []
    const copy = [...pool]
    shuffle(copy)
    setQuiz(copy.slice(0, numQ))
    setAnswers({})
    setResults(null)
    setPage('quiz')
  }

  function submit() {
    let correct = 0
    quiz.forEach(q => {
      const a = answers[q.id]
      if (a !== undefined && a === q.correctIndex) correct++
    })
    setResults({ total: quiz.length, correct })
    setPage('results')
  }

  function exportJSON() {
    const payload = { meta:{app:'Mathéfacile', date: new Date().toISOString(), ageGroup}, quiz, answers, results }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mathefacile-${ageGroup}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const styles = {
    container: { fontFamily: 'Helvetica, Arial, sans-serif', padding:20, maxWidth:980, margin:'0 auto' },
    card: { background:'#fff', borderRadius:12, padding:16, boxShadow:'0 6px 18px rgba(0,0,0,0.06)' },
    bigButton: { padding:'12px 16px', borderRadius:10, border:'none', cursor:'pointer' }
  }

  return (
    <div style={{background:'#f7fbff', minHeight:'100vh', padding:20}}>
      <div style={styles.container}>
        <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
          <Logo />
          <div style={{textAlign:'right'}}>
            <div style={{fontSize:12,color:'#666'}}>Version prototype • Français</div>
            <div style={{marginTop:8}}>
              <button onClick={() => { setPage('home'); setResults(null) }} style={{...styles.bigButton, background:'#e8f7ff'}}>Accueil</button>
            </div>
          </div>
        </header>

        {page === 'home' && (
          <div style={styles.card}>
            <h2 style={{marginTop:0}}>Bienvenue sur Mathéfacile 🎈</h2>
            <p>Choisis le niveau de l'enfant et commence à apprendre en t'amusant. Les explications sont simples et claires.</p>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:12}}>
              {AGE_GROUPS.map(g => (
                <button key={g.id} onClick={() => { setAgeGroup(g.id); setPage('level') }} style={{...styles.bigButton, background:'#fff', textAlign:'left'}}>
                  <div style={{fontWeight:700}}>{g.label}</div>
                  <div style={{fontSize:12,color:'#666'}}>Exemples et évaluations</div>
                </button>
              ))}
            </div>

            <div style={{marginTop:14, fontSize:13, color:'#666'}}>
              <strong>Tip :</strong> Pour un test rapide, choisis 20 questions.
            </div>

            <footer style={{marginTop:14,fontSize:12,color:'#888'}}>
              Prototype créé pour test. Plus tard : comptes élèves et suivi.
            </footer>
          </div>
        )}

        {page === 'level' && (
          <div style={styles.card}>
            <button onClick={() => setPage('home')} style={{border:'none',background:'transparent',color:'#0077cc',cursor:'pointer'}}>← Retour</button>
            <h3 style={{marginTop:4}}>{AGE_GROUPS.find(a=>a.id===ageGroup).label}</h3>
            <p style={{color:'#666'}}>Choisis combien de questions (20–30 recommandé) puis clique sur Démarrer.</p>

            <div style={{display:'flex',gap:8,alignItems:'center',marginTop:8}}>
              <label>Nombre de questions:</label>
              <input type="number" min={10} max={50} value={numQ} onChange={e=>setNumQ(Math.max(5,Math.min(50,Number(e.target.value))))} style={{width:80,padding:6,borderRadius:6,border:'1px solid #ddd'}} />
            </div>

            <div style={{marginTop:12}}>
              <button onClick={startQuiz} style={{...styles.bigButton, background:'#66bb6a', color:'#fff'}}>Démarrer</button>
              <button onClick={() => setPage('lesson')} style={{...styles.bigButton, background:'#ffb74d', color:'#fff', marginLeft:8}}>Voir une leçon</button>
            </div>
          </div>
        )}

        {page === 'lesson' && (
          <div style={styles.card}>
            <button onClick={() => setPage('level')} style={{border:'none',background:'transparent',color:'#0077cc',cursor:'pointer'}}>← Retour</button>
            <h3>Leçon rapide — Addition simple</h3>
            <ol>
              <li>Donne 3 jetons, puis 2 de plus.</li>
              <li>Demande combien il y en a au total (3 + 2 = 5).</li>
              <li>Fais dessiner la situation et écris l'opération.</li>
            </ol>
            <p style={{background:'#fff8e1',padding:10,borderRadius:8}}>Astuce : montre et fais compter à voix haute.</p>
            <button onClick={() => setPage('level')} style={{...styles.bigButton, marginTop:10}}>Retour</button>
          </div>
        )}

        {page === 'quiz' && (
          <div>
            <button onClick={() => setPage('level')} style={{border:'none',background:'transparent',color:'#0077cc',cursor:'pointer'}}>← Annuler</button>
            <h3 style={{marginTop:6}}>{AGE_GROUPS.find(a=>a.id===ageGroup).label} — Questionnaire</h3>
            <p style={{color:'#666'}}>Choisis la bonne réponse. Après avoir répondu, l'explication s'affichera.</p>

            <ol style={{paddingLeft:16}}>
              {quiz.map((q, idx) => (
                <li key={q.id} style={{marginBottom:12,padding:12,background:'#fff',borderRadius:8}}>
                  <div style={{fontWeight:700}}>Q{idx+1}. {q.prompt}</div>
                  <div style={{marginTop:8}}>
                    {q.choices.map((c,ci) => (
                      <label key={ci} style={{display:'block',marginTop:6}}>
                        <input type="radio" name={q.id} checked={answers[q.id]===ci} onChange={()=>setAnswers(a=>({...a,[q.id]:ci}))} /> <span style={{marginLeft:8}}>{String(c)}</span>
                      </label>
                    ))}
                  </div>
                  {answers[q.id] !== undefined && (
                    <div style={{marginTop:8,background:'#e8f7ff',padding:8,borderRadius:6}}>
                      <strong>Explication :</strong> {q.explanation}
                    </div>
                  )}
                </li>
              ))}
            </ol>

            <div style={{marginTop:12}}>
              <button onClick={submit} style={{...styles.bigButton, background:'#1976d2', color:'#fff'}}>Soumettre</button>
              <button onClick={()=>setAnswers({})} style={{...styles.bigButton, marginLeft:8}}>Réinitialiser</button>
              <button onClick={exportJSON} style={{...styles.bigButton, marginLeft:8}}>Exporter (JSON)</button>
            </div>
          </div>
        )}

        {page === 'results' && results && (
          <div style={styles.card}>
            <button onClick={() => setPage('home')} style={{border:'none',background:'transparent',color:'#0077cc',cursor:'pointer'}}>← Accueil</button>
            <h3>Résultats</h3>
            <p>Score: {results.correct} / {results.total} ({Math.round(100*results.correct/results.total)}%)</p>
            <p style={{color:'#666'}}>Si le score &lt; 70% : refaire des exercices du même thème. Sinon : bravo, passe au niveau suivant.</p>
            <div style={{marginTop:10}}>
              <button onClick={() => setPage('home')} style={{...styles.bigButton}}>Terminé</button>
              <button onClick={() => { setPage('quiz') }} style={{...styles.bigButton, marginLeft:8}}>Reprendre</button>
              <button onClick={exportJSON} style={{...styles.bigButton, marginLeft:8}}>Télécharger le rapport</button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
