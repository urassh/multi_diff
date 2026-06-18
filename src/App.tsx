import { useMemo, useState } from 'react'
import { createTwoFilesPatch } from 'diff'

type Pair = {
  id: string
  label: string
  left: string
  right: string
}

const makeId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.floor(Math.random() * 1e9)}`
}

const newPair = (index: number): Pair => ({
  id: makeId(),
  label: `pair-${index}`,
  left: '',
  right: '',
})

const buildUnifiedDiff = (pair: Pair, contextLines: number): string => {
  const oldHeader = `${pair.label}/a`
  const newHeader = `${pair.label}/b`
  return createTwoFilesPatch(
    oldHeader,
    newHeader,
    pair.left,
    pair.right,
    undefined,
    undefined,
    { context: contextLines },
  )
}

export default function App() {
  const [pairs, setPairs] = useState<Pair[]>(() => [newPair(1)])
  const [contextLines, setContextLines] = useState<number>(3)
  const [copied, setCopied] = useState<boolean>(false)

  const bundledDiff = useMemo(() => {
    return pairs.map((p) => buildUnifiedDiff(p, contextLines)).join('\n')
  }, [pairs, contextLines])

  const addPair = () => {
    setPairs((prev) => [...prev, newPair(prev.length + 1)])
  }

  const removePair = (id: string) => {
    setPairs((prev) => prev.filter((p) => p.id !== id))
  }

  const updatePair = (id: string, patch: Partial<Pair>) => {
    setPairs((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(bundledDiff)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>multi diff tool</h1>
        <p className="app__lead">
          左右の textarea を比較して unified diff を生成します。複数の組を束ねて 1
          つのテキストとして出力できます。
        </p>
      </header>

      <section className="controls">
        <label className="controls__field">
          <span>context lines</span>
          <input
            type="number"
            min={0}
            max={50}
            value={contextLines}
            onChange={(e) =>
              setContextLines(Math.max(0, Number(e.target.value) || 0))
            }
          />
        </label>
        <button type="button" className="btn btn--primary" onClick={addPair}>
          + 組を追加
        </button>
      </section>

      <section className="pairs">
        {pairs.map((pair, index) => (
          <article key={pair.id} className="pair">
            <header className="pair__header">
              <input
                className="pair__label"
                type="text"
                value={pair.label}
                onChange={(e) =>
                  updatePair(pair.id, { label: e.target.value })
                }
                aria-label={`pair ${index + 1} のラベル`}
              />
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => removePair(pair.id)}
                disabled={pairs.length === 1}
                title={pairs.length === 1 ? '最後の組は削除できません' : '削除'}
              >
                削除
              </button>
            </header>
            <div className="pair__body">
              <label className="pair__col">
                <span>左 (a)</span>
                <textarea
                  value={pair.left}
                  onChange={(e) =>
                    updatePair(pair.id, { left: e.target.value })
                  }
                  spellCheck={false}
                  placeholder="比較元のテキスト"
                />
              </label>
              <label className="pair__col">
                <span>右 (b)</span>
                <textarea
                  value={pair.right}
                  onChange={(e) =>
                    updatePair(pair.id, { right: e.target.value })
                  }
                  spellCheck={false}
                  placeholder="比較先のテキスト"
                />
              </label>
            </div>
          </article>
        ))}
      </section>

      <section className="result">
        <header className="result__header">
          <h2>bundled diff</h2>
          <button
            type="button"
            className="btn btn--primary"
            onClick={copyAll}
            disabled={!bundledDiff.trim()}
          >
            {copied ? 'コピーしました' : '全部コピー'}
          </button>
        </header>
        <pre className="result__body">
          {bundledDiff || '(diff はまだありません)'}
        </pre>
      </section>
    </div>
  )
}
