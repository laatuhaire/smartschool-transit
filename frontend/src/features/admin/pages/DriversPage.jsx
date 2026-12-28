import Field from "../components/Field";
import { formatDate } from "../adminConfig";

export default function DriversPage({ drivers, loadDrivers, editingDriver, handleDriverSubmit, driverFields, driverForm, setDriverForm, driverSaving, driversLoading, setEditingDriver, startDriverEdit }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Driver profiles</h2>
                                <p className="muted">
                                    Review and update licence and verification details.
                                    Driver names are not included in the current driver-list API response.
                                </p>
                            </div>
                            <button type="button" className="secondary-button" onClick={loadDrivers}>
                                Refresh
                            </button>
                        </div>

                        {editingDriver && (
                            <form className="admin-settings-form admin-edit-form" onSubmit={handleDriverSubmit}>
                                <h3>Update driver profile #{editingDriver}</h3>
                                <div className="settings-grid">
                                    {driverFields.map((field) => (
                                        <Field
                                            key={field.name}
                                            field={field}
                                            value={driverForm[field.name]}
                                            onChange={(event) => setDriverForm((current) => ({
                                                ...current,
                                                [event.target.name]: event.target.value,
                                            }))}
                                        />
                                    ))}
                                </div>
                                <div className="settings-actions">
                                    <button type="button" className="secondary-button" onClick={() => setEditingDriver(null)}>
                                        Cancel
                                    </button>
                                    <button className="primary-button" type="submit" disabled={driverSaving}>
                                        {driverSaving ? "Saving..." : "Update profile"}
                                    </button>
                                </div>
                            </form>
                        )}

                        {driversLoading ? (
                            <p className="muted">Loading driver profiles...</p>
                        ) : drivers.length === 0 ? (
                            <p className="muted">No driver profiles were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Profile ID</th>
                                            <th>User ID</th>
                                            <th>Licence number</th>
                                            <th>Licence expiry</th>
                                            <th>Verification</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {drivers.map((driver) => (
                                            <tr key={driver.id}>
                                                <td>{driver.id}</td>
                                                <td>{driver.user_id}</td>
                                                <td>{driver.licence_number}</td>
                                                <td>{formatDate(driver.licence_expiry)}</td>
                                                <td>{driver.verification_status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startDriverEdit(driver)}
                                                    >
                                                        Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
    );
}
