import Field from "../components/Field";

export default function StaffAccountPage({ handleStaffSubmit, staffForm, handleStaffChange, driverFields, staffSaving, createdAccount }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Create a staff account</h2>
                                <p className="muted">
                                    Create Transport Administrator or Driver accounts. To create a login for an existing guardian record, open that student's Guardians & pickup section in Student management.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleStaffSubmit}>
                            <div className="settings-grid">
                                <label className="settings-field">
                                    <span>Full name</span>
                                    <input name="full_name" value={staffForm.full_name} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Email address</span>
                                    <input type="email" name="email" value={staffForm.email} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Temporary password (at least 10 characters)</span>
                                    <input type="password" name="password" minLength="10" value={staffForm.password} onChange={handleStaffChange} required />
                                </label>
                                <label className="settings-field">
                                    <span>Account role</span>
                                    <select name="role" value={staffForm.role} onChange={handleStaffChange}>
                                        <option value="Driver">Driver</option>
                                        <option value="Transport Administrator">Transport Administrator</option>
                                    </select>
                                </label>

                                {staffForm.role === "Driver" && driverFields.map((field) => (
                                    <Field
                                        key={field.name}
                                        field={field}
                                        value={staffForm[field.name]}
                                        onChange={handleStaffChange}
                                    />
                                ))}

                            </div>

                            <div className="settings-actions">
                                <button className="primary-button" type="submit" disabled={staffSaving}>
                                    {staffSaving ? "Creating account..." : "Create account"}
                                </button>
                            </div>
                        </form>

                        {createdAccount?.user && (
                            <div className="created-account">
                                <h3>Account created</h3>
                                <p><strong>Name:</strong> {createdAccount.user.full_name}</p>
                                <p><strong>Email:</strong> {createdAccount.user.email}</p>
                                <p><strong>Role:</strong> {createdAccount.user.role}</p>
                                <p><strong>User ID:</strong> {createdAccount.user.id}</p>
                                {createdAccount.driver_profile && (
                                    <p><strong>Driver profile ID:</strong> {createdAccount.driver_profile.id}</p>
                                )}
                            </div>
                        )}
                    </section>
    );
}
