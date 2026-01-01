const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-base-100 text-base-content transition-colors duration-300">
      <main className="min-h-screen">{children}</main>
    </div>
  );
};

export default MainLayout;


