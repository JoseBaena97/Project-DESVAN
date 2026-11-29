import { useEffect, useRef, useState } from "react";
import { autocompleteAddress, hasGeoapifyKey } from "../lib/geoapify";
import "./AddressAutocomplete.css";

// Campo de dirección con sugerencias de Geoapify.
// - onChange(texto): cada vez que se escribe (la dirección ya no está validada).
// - onSelect({ address, lat, lon }): al elegir una sugerencia.
// Sin clave de Geoapify funciona como un input normal.
export const AddressAutocomplete = ({
	value,
	onChange,
	onSelect,
	placeholder = "Busca una dirección...",
	className = "",
	disabled = false,
	id,
	name,
}) => {
	const [suggestions, setSuggestions] = useState([]);
	const [open, setOpen] = useState(false);
	const [active, setActive] = useState(-1);
	const [loading, setLoading] = useState(false);
	const wrapperRef = useRef(null);
	const skipNextSearch = useRef(false);

	// Buscar con una pequeña espera, cancelando la búsqueda anterior
	useEffect(() => {
		if (skipNextSearch.current) {
			skipNextSearch.current = false;
			return;
		}
		if (!hasGeoapifyKey || disabled || !value || value.trim().length < 3) {
			setSuggestions([]);
			return;
		}
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			setLoading(true);
			try {
				const results = await autocompleteAddress(value, { signal: controller.signal });
				setSuggestions(results);
				setActive(-1);
				setOpen(true);
			} catch (err) {
				if (err.name !== "AbortError") setSuggestions([]);
			} finally {
				setLoading(false);
			}
		}, 300);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [value, disabled]);

	// Cerrar al hacer clic fuera
	useEffect(() => {
		const handleClickOutside = (e) => {
			if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const choose = (place) => {
		skipNextSearch.current = true;
		setOpen(false);
		setSuggestions([]);
		onSelect?.(place);
	};

	const handleKeyDown = (e) => {
		if (!open || suggestions.length === 0) return;
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActive((i) => (i + 1) % suggestions.length);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
		} else if (e.key === "Enter" && active >= 0) {
			e.preventDefault();
			choose(suggestions[active]);
		} else if (e.key === "Escape") {
			setOpen(false);
		}
	};

	const listId = `${id || name || "address"}-suggestions`;
	const showList = open && suggestions.length > 0;

	return (
		<div className="address-autocomplete" ref={wrapperRef}>
			<input
				id={id}
				name={name}
				type="text"
				className={className}
				placeholder={placeholder}
				value={value}
				disabled={disabled}
				autoComplete="off"
				role="combobox"
				aria-expanded={showList}
				aria-controls={listId}
				aria-autocomplete="list"
				aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
				onChange={(e) => {
					skipNextSearch.current = false;
					onChange?.(e.target.value);
				}}
				onFocus={() => suggestions.length > 0 && setOpen(true)}
				onKeyDown={handleKeyDown}
			/>
			{loading && <i className="fa-solid fa-spinner fa-spin address-autocomplete-spinner" aria-hidden="true" />}
			{showList && (
				<ul className="address-autocomplete-list" id={listId} role="listbox">
					{suggestions.map((s, i) => (
						<li
							key={s.id || `${s.lat},${s.lon}`}
							id={`${listId}-${i}`}
							role="option"
							aria-selected={i === active}
							className={`address-autocomplete-item${i === active ? " active" : ""}`}
							onMouseDown={(e) => {
								e.preventDefault();
								choose(s);
							}}
							onMouseEnter={() => setActive(i)}
						>
							<i className="fa-solid fa-location-dot" aria-hidden="true" />
							<span>
								<strong>{s.line1}</strong>
								{s.line2 && <small>{s.line2}</small>}
							</span>
						</li>
					))}
					<li className="address-autocomplete-credit" aria-hidden="true">Powered by Geoapify</li>
				</ul>
			)}
		</div>
	);
};
