/* كروت التحميل — نفس markup buildSkeletonCards في app.js بالحرف (shimmer-wrap / sk-card / skeleton) */
export default function SkeletonCards({ count = 5 }: { count?: number }) {
  return (
    <div className="shimmer-wrap">
      {Array.from({ length: count }).map((_, i) => (
        <div className="sk-card" key={i}>
          <div className="sk-img skeleton" />
          <div className="sk-body">
            <div className="sk-line w80 h16 skeleton" />
            <div className="sk-line w60 skeleton" />
            <div className="sk-line w40 skeleton" />
            <div className="sk-line w100 h20 skeleton" style={{ marginTop: 'auto' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
