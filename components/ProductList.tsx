'use client'

interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating?: {
    rate: number
    count: number
  }
}

interface ProductListProps {
  products: Product[]
}

export function ProductList({ products }: ProductListProps) {
  if (!products || products.length === 0) return null

  return (
    <div className="mt-4">
      <h3 className="text-lg font-semibold mb-4">Products ({products.length})</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="border rounded-lg p-4 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow"
          >
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-48 object-contain mb-2"
            />
            <h4 className="font-semibold text-sm mb-1 line-clamp-2">{product.title}</h4>
            <p className="text-blue-600 dark:text-blue-400 font-bold mb-2">
              ${product.price}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
              {product.description}
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">{product.category}</span>
              {product.rating && (
                <span className="text-yellow-500">
                  ⭐ {product.rating.rate} ({product.rating.count})
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
