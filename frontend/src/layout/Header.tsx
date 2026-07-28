import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="bg-gradient-to-r from-turkey-navy to-turkey-dark text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 no-underline">
            <span className="text-2xl">🇹🇷</span>
            <h1 className="font-display text-xl font-bold tracking-wide text-white m-0">
              Turkey Tourism
            </h1>
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              to="/destinations"
              className="text-gray-200 hover:text-turkey-gold transition-colors font-medium no-underline"
            >
              Destinations
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}