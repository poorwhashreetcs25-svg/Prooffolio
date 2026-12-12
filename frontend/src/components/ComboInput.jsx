import { useEffect, useMemo, useRef, useState } from "react";

export default function ComboInput({
  value,
  onChange,
  groups,
  placeholder,
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setShowAll(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const query = value.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (showAll || !query) return groups;
    return groups
      .map((g) => {
        const catMatch = g.category.toLowerCase().includes(query);
        const items = catMatch
          ? g.items
          : g.items.filter((item) => item.toLowerCase().includes(query));
        return { category: g.category, items };
      })
      .filter((g) => g.items.length > 0);
  }, [groups, query, showAll]);

  const flatItems = useMemo(
    () => filteredGroups.flatMap((g) => g.items),
    [filteredGroups]
  );

  function selectItem(item) {
    onChange(item);
    setOpen(false);
    setShowAll(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(e) {
    if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setOpen(true);
      setActiveIndex(0);
      e.preventDefault();
      return;
    }
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (flatItems.length ? (i + 1) % flatItems.length : -1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) =>
        flatItems.length ? (i <= 0 ? flatItems.length - 1 : i - 1) : -1
      );
    } else if (e.key === "Enter" && activeIndex >= 0 && flatItems[activeIndex]) {
      e.preventDefault();
      selectItem(flatItems[activeIndex]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setShowAll(false);
      setActiveIndex(-1);
    }
  }

  let runningIdx = 0;

  return (
    <div className="combo-wrap" ref={wrapRef}>
      <input
        type="text"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={value}
        onFocus={() => {
          setOpen(true);
          setShowAll(false);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setShowAll(false);
          setActiveIndex(-1);
        }}
        onKeyDown={handleKeyDown}
        autoComplete="off"
      />
      <button
        type="button"
        className="combo-toggle"
        aria-label={`Browse ${ariaLabel} list`}
        tabIndex={-1}
        onClick={() => {
          if (open) {
            setOpen(false);
            setShowAll(false);
          } else {
            setShowAll(true);
            setOpen(true);
          }
        }}
      >
        {open ? "▴" : "▾"}
      </button>

      {open && (
        <div className="combo-menu" role="listbox">
          {filteredGroups.length > 0 ? (
            filteredGroups.map((group) => (
              <div key={group.category}>
                <div className="combo-group-label">{group.category}</div>
                {group.items.map((item) => {
                  const idx = runningIdx++;
                  const isActive = idx === activeIndex || item === value;
                  return (
                    <button
                      type="button"
                      key={item}
                      role="option"
                      aria-selected={item === value}
                      className={`combo-option${isActive ? " active" : ""}`}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectItem(item);
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="combo-empty">
              Using custom entry: <strong>"{value.trim()}"</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
