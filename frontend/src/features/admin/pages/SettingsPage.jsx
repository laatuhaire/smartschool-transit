import Field from "../components/Field";
export default function SettingsPage({ settingsLoading, handleSettingsSubmit, settingFields, settings, handleSettingsChange, settingsSaving, settingsExist }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Transport operating settings</h2>
                                <p className="muted">
                                    Configure the operating rules used when generating school transport plans.
                                </p>
                            </div>
                        </div>

                        {settingsLoading ? (
                            <p className="muted">Loading school settings...</p>
                        ) : (
                            <form className="admin-settings-form" onSubmit={handleSettingsSubmit}>
                                <p className="muted">
                                    Journey-time targets guide route planning; they are not eligibility limits. Students are not refused transport because they live farther away. Review longer estimates alongside school arrival needs, route conditions and available vehicles.
                                </p>
                                <div className="settings-grid">
                                    {settingFields.map((field) => (
                                        <Field
                                            key={field.name}
                                            field={field}
                                            value={settings[field.name]}
                                            onChange={handleSettingsChange}
                                        />
                                    ))}
                                </div>
                                <div className="settings-actions">
                                    <button className="primary-button" type="submit" disabled={settingsSaving}>
                                        {settingsSaving ? "Saving..." : settingsExist ? "Update settings" : "Save settings"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </section>
    );
}
