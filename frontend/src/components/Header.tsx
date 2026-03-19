import { FiSearch, FiBell, FiSettings } from 'react-icons/fi';

export default function Header() {
  return (
    <header className="flex items-center justify-between px-8 py-6 sticky top-0 bg-transparent z-30">
      <div className="flex-1 max-w-xl">
        <label className="relative block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
            <FiSearch className="w-5 h-5" />
          </span>
          <input
            className="w-full bg-white border-0 rounded-full py-3 pl-12 pr-4 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-shadow text-sm placeholder:text-slate-400"
            placeholder="Search for events, patients etc."
            type="text"
            name="search"
          />
        </label>
      </div>
      
      <div className="flex items-center gap-4 ml-8">
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary shadow-sm hover:shadow transition-shadow relative">
          <FiBell className="w-5 h-5" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary shadow-sm hover:shadow transition-shadow">
          <FiSettings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
