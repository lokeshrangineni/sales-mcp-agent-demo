'use client'

interface CategorySelectorProps {
  categories: string[]
  onSelect: (category: string) => void
}

export function CategorySelector({ categories, onSelect }: CategorySelectorProps) {
  if (!categories || categories.length === 0) return null

  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold mb-2">Categories</h3>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => onSelect(category)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  )
}
