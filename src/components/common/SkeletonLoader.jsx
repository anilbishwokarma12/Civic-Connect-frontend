const SkeletonLoader = ({ type = 'card', count = 1 }) => {
  const pulse = 'animate-pulse bg-gray-200 dark:bg-gray-800 rounded'

  const CardSkeleton = () => (
    <div className="card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className={`${pulse} w-12 h-12 rounded-xl`} />
        <div className="flex-1 space-y-2">
          <div className={`${pulse} h-4 w-3/4`} />
          <div className={`${pulse} h-3 w-1/2`} />
        </div>
      </div>
      <div className="space-y-2">
        <div className={`${pulse} h-3 w-full`} />
        <div className={`${pulse} h-3 w-5/6`} />
        <div className={`${pulse} h-3 w-4/6`} />
      </div>
      <div className="flex gap-2">
        <div className={`${pulse} h-8 w-24 rounded-full`} />
        <div className={`${pulse} h-8 w-20 rounded-full`} />
      </div>
    </div>
  )

  const PageSkeleton = () => (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className={`${pulse} w-16 h-16 rounded-2xl mx-auto`} />
        <div className={`${pulse} h-4 w-32 mx-auto`} />
      </div>
    </div>
  )

  const StatSkeleton = () => (
    <div className="stat-card">
      <div className={`${pulse} h-3 w-24`} />
      <div className={`${pulse} h-8 w-16`} />
      <div className={`${pulse} h-2 w-20`} />
    </div>
  )

  const TableRowSkeleton = () => (
    <tr>
      {[...Array(5)].map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className={`${pulse} h-4 w-full`} />
        </td>
      ))}
    </tr>
  )

  if (type === 'page') return <PageSkeleton />
  if (type === 'stat') return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(count)].map((_, i) => <StatSkeleton key={i} />)}
    </div>
  )
  if (type === 'table') return (
    <tbody>
      {[...Array(count)].map((_, i) => <TableRowSkeleton key={i} />)}
    </tbody>
  )

  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => <CardSkeleton key={i} />)}
    </div>
  )
}

export default SkeletonLoader