export default function Footer() {
  return (
    <footer className="bg-turkey-navy text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} Turkey Tourism. All rights reserved.
          </p>
          <p className="text-sm text-gray-400">
            Discover the beauty of Turkey
          </p>
        </div>
      </div>
    </footer>
  );
}