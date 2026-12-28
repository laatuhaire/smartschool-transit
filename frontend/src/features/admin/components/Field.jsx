export default function Field({ field, value, onChange }) {
    return (
        <label className="settings-field" key={field.name}>
            <span>{field.label}</span>
            <input
                type={field.type || "text"}
                name={field.name}
                value={value ?? ""}
                onChange={onChange}
                required={field.required !== false}
                min={field.type === "number" ? "0" : undefined}
                step={field.step || (field.type === "number" ? "1" : undefined)}
            />
        </label>
    );
}
