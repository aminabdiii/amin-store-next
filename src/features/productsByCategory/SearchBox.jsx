import { Search } from "@mui/icons-material";
import { useState } from "react";
import { HiXMark } from "react-icons/hi2";
import { useCatalogSearch } from "@/routing/useCatalogSearch";

function SearchBox({ className }) {
  const [currentParams, setSearchParams, pending] = useCatalogSearch();
  const searchParams = new URLSearchParams(currentParams);
  const [search, setSearch] = useState(searchParams.get("s") || "");

  function onSearch(event) {
    event.preventDefault();

    searchParams.set("s", search);
    setSearchParams(searchParams);
  }
  function onEmptySearch(event) {
    event.preventDefault();

    setSearch("");
    searchParams.delete("s");
    setSearchParams(searchParams);
  }

  return (
    <form
      onSubmit={onSearch}
      aria-busy={pending}
      className={`relative flex items-center ${className}`}
    >
      <input
        type="text"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search..."
        aria-label="Search products"
        maxLength={200}
        className="h-full w-full rounded-md border p-5 pl-12 font-medium shadow shadow-gray-300 outline-none"
      />
      <button className="absolute left-0 h-full p-3" type="submit" aria-label="Search" disabled={pending}>
        <Search />
      </button>
      {(search.length > 0 || searchParams.has("s")) && (
        <button type="button" aria-label="Clear search" className="absolute right-0 p-3" onClick={onEmptySearch}>
          <HiXMark />
        </button>
      )}
    </form>
  );
}

export default SearchBox;
