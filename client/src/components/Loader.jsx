const Loader = ({ fullScreen = false }) => {
  const inner = (
    <div className="flex items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
    </div>
  );
  if (fullScreen) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-50">{inner}</div>;
  }
  return <div className="py-16">{inner}</div>;
};

export default Loader;