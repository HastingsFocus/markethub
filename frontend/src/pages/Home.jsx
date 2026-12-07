
const Home = () => {
  return (
    <div className="min-h-[650px] bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white p-10 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-wider text-orange-500">
            Welcome to MarketHub
          </p>

          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight text-gray-900 md:text-5xl">
            Discover products.
            <span className="text-orange-500"> Shop with confidence.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-gray-500">
            Explore products from different sellers and find what
            you need, all in one marketplace.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
