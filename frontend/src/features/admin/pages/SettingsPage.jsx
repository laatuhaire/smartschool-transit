import React from "react";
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
