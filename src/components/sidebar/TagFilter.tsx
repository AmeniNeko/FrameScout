import type { TagGroupView } from '../../lib/search/tagCategories'

interface TagFilterProps {
  groups: TagGroupView[]
  activeTags: ReadonlySet<string>
  onToggleTag: (tag: string) => void
}

/** 分组标签筛选：组内多选 OR、跨组 AND（如「夏」+「江景」）。 */
export function TagFilter({ groups, activeTags, onToggleTag }: TagFilterProps) {
  if (groups.length === 0) {
    return null
  }

  return (
    <div className="space-y-2.5">
      {groups.map((group) => (
        <div key={group.id}>
          <p className="mb-1 text-[11px] font-medium tracking-wide text-ink-400">{group.label}</p>
          <div className="flex flex-wrap gap-1.5">
            {group.tags.map((tag) => {
              const active = activeTags.has(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleTag(tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                    active
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-cream-300 bg-[#fffdf8] text-ink-700 hover:border-emerald-300 hover:text-emerald-700'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
