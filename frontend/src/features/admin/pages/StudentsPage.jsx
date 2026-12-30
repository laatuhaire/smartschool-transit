export default function StudentsPage({ students, editingStudent, handleStudentSubmit, studentForm, setStudentForm, cancelStudentEdit, studentSaving, loadStudents, studentsLoading, startStudentEdit, openStudentRecords, studentPagination, studentPage, setStudentPage, selectedStudent, setSelectedStudent, guardiansLoading, guardians, unlinkGuardian, handleGuardianSubmit, guardianForm, setGuardianForm, guardianSaving, guardianAccountForm, setGuardianAccountForm, guardianAccountSaving, startGuardianAccount, handleGuardianAccountSubmit, cancelGuardianAccount, pickupPointsLoading, pickupPoints, startPickupPointEdit, editingPickupPoint, handlePickupPointSubmit, pickupPointForm, setPickupPointForm, captureCurrentLocation, locationLoading, setEditingPickupPoint, emptyPickupPoint, pickupPointSaving }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>{editingStudent ? "Update student" : "Register a student"}</h2>
                                <p className="muted">
                                    Register students, maintain their guardian contacts and record their actual pickup locations.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleStudentSubmit}>
                            <div className="settings-grid">
                                <label className="settings-field">
                                    <span>Student full name</span>
                                    <input
                                        value={studentForm.full_name}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, full_name: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Class</span>
                                    <input
                                        value={studentForm.class_name}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, class_name: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Age group</span>
                                    <input
                                        value={studentForm.age_group}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, age_group: event.target.value }))}
                                        placeholder="Enter the school's age-group label"
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Maximum ride time (minutes)</span>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={studentForm.ride_limit_minutes}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, ride_limit_minutes: event.target.value }))}
                                        required
                                    />
                                </label>
                                <label className="settings-field">
                                    <span>Student status</span>
                                    <select
                                        value={studentForm.status}
                                        onChange={(event) => setStudentForm((current) => ({ ...current, status: event.target.value }))}
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </label>
                            </div>
                            <div className="settings-actions">
                                {editingStudent && (
                                    <button type="button" className="secondary-button" onClick={cancelStudentEdit}>
                                        Cancel
                                    </button>
                                )}
                                <button className="primary-button" type="submit" disabled={studentSaving}>
                                    {studentSaving ? "Saving..." : editingStudent ? "Update student" : "Register student"}
                                </button>
                            </div>
                        </form>

                        <div className="admin-list-heading">
                            <h2>Registered students</h2>
                            <button type="button" className="secondary-button" onClick={() => loadStudents()}>
                                Refresh
                            </button>
                        </div>

                        {studentsLoading ? (
                            <p className="muted">Loading students...</p>
                        ) : students.length === 0 ? (
                            <p className="muted">No students were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Class</th>
                                            <th>Age group</th>
                                            <th>Ride limit</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student) => (
                                            <tr key={student.id}>
                                                <td>{student.full_name}</td>
                                                <td>{student.class_name}</td>
                                                <td>{student.age_group}</td>
                                                <td>{student.ride_limit_minutes} min</td>
                                                <td>{student.status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startStudentEdit(student)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => openStudentRecords(student)}
                                                    >
                                                        Guardians & pickup
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {studentPagination && (
                            <div className="admin-list-heading">
                                <span className="muted">
                                    Page {studentPagination.page} of {studentPagination.totalPages} · {studentPagination.total} students
                                </span>
                                <div className="settings-actions">
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        disabled={studentPage <= 1 || studentsLoading}
                                        onClick={() => setStudentPage((current) => current - 1)}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        disabled={studentPage >= studentPagination.totalPages || studentsLoading}
                                        onClick={() => setStudentPage((current) => current + 1)}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}

                        {selectedStudent && (
                            <div className="student-records">
                                <div className="admin-list-heading">
                                    <div>
                                        <h2>{selectedStudent.full_name}</h2>
                                        <p className="muted">Guardian contacts and pickup points for this student.</p>
                                    </div>
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => setSelectedStudent(null)}
                                    >
                                        Close
                                    </button>
                                </div>

                                <div className="student-record-summary">
                                    <div className="student-record-summary-card">
                                        <span>Linked guardians</span>
                                        <strong>{guardiansLoading ? "…" : guardians.length}</strong>
                                        <small>
                                            {guardiansLoading
                                                ? "Loading guardian records"
                                                : guardians.length
                                                    ? guardians.map((link) => link.guardian?.full_name).filter(Boolean).join(", ")
                                                    : "No guardian linked yet"}
                                        </small>
                                    </div>
                                    <div className="student-record-summary-card">
                                        <span>Saved pickup points</span>
                                        <strong>{pickupPointsLoading ? "…" : pickupPoints.length}</strong>
                                        <small>
                                            {pickupPointsLoading
                                                ? "Loading pickup locations"
                                                : pickupPoints.length
                                                    ? pickupPoints.map((point) => point.label).join(", ")
                                                    : "No pickup location recorded"}
                                        </small>
                                    </div>
                                </div>

                                <div className="student-record-grid">
                                    <section className="admin-edit-form">
                                        <h3>Guardians linked to {selectedStudent.full_name}</h3>

                                        {guardiansLoading ? (
                                            <p className="muted">Loading guardians...</p>
                                        ) : guardians.length === 0 ? (
                                            <p className="muted">No guardians are linked to this student.</p>
                                        ) : (
                                            <div className="admin-table-wrap">
                                                <table className="admin-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Name</th>
                                                            <th>Phone</th>
                                                            <th>Relationship</th>
                                                            <th>Primary</th>
                                                            <th>Login</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {guardians.map((link) => (
                                                            <tr key={`${link.student_id}-${link.guardian_id}`}>
                                                                <td>{link.guardian?.full_name || "—"}</td>
                                                                <td>{link.guardian?.phone || "—"}</td>
                                                                <td>{link.relationship}</td>
                                                                <td>{link.is_primary ? "Yes" : "No"}</td>
                                                                <td>{link.guardian?.user_id ? "Login linked" : "No login"}</td>
                                                                <td>
                                                                    {!link.guardian?.user_id && (
                                                                        <button
                                                                            type="button"
                                                                            className="table-action"
                                                                            onClick={() => startGuardianAccount(link)}
                                                                        >
                                                                            Create login
                                                                        </button>
                                                                    )}
                                                                    {" "}
                                                                    <button
                                                                        type="button"
                                                                        className="table-action"
                                                                        onClick={() => unlinkGuardian(link.guardian_id)}
                                                                    >
                                                                        Unlink
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        {guardianAccountForm.guardian_id && (
                                            <section className="guardian-account-panel">
                                                <h3 className="student-subheading">
                                                    Create login for {guardians.find(link => Number(link.guardian_id) === Number(guardianAccountForm.guardian_id))?.guardian?.full_name || "selected guardian"}
                                                </h3>
                                                <p className="muted">
                                                    This creates a login for the existing guardian record. It does not create another guardian or student link. The signed-in administrator session is used securely; there is no access token to copy.
                                                </p>
                                                <form className="admin-settings-form" onSubmit={handleGuardianAccountSubmit}>
                                                    <div className="settings-grid">
                                                        <label className="settings-field">
                                                            <span>Guardian email address</span>
                                                            <input
                                                                type="email"
                                                                value={guardianAccountForm.email}
                                                                onChange={event => setGuardianAccountForm(current => ({ ...current, email: event.target.value }))}
                                                                placeholder="Enter the guardian's real email"
                                                                required
                                                            />
                                                        </label>
                                                        <label className="settings-field">
                                                            <span>Initial password (at least 10 characters)</span>
                                                            <input
                                                                type="password"
                                                                minLength="10"
                                                                value={guardianAccountForm.password}
                                                                onChange={event => setGuardianAccountForm(current => ({ ...current, password: event.target.value }))}
                                                                required
                                                            />
                                                        </label>
                                                    </div>
                                                    <div className="settings-actions">
                                                        <button type="button" className="secondary-button" onClick={cancelGuardianAccount} disabled={guardianAccountSaving}>Cancel</button>
                                                        <button type="submit" className="primary-button" disabled={guardianAccountSaving}>
                                                            {guardianAccountSaving ? "Creating login..." : "Create guardian login"}
                                                        </button>
                                                    </div>
                                                </form>
                                            </section>
                                        )}

                                        <h3 className="student-subheading">Add guardian</h3>
                                        <form className="admin-settings-form" onSubmit={handleGuardianSubmit}>
                                            <div className="settings-grid">
                                                <label className="settings-field">
                                                    <span>Guardian full name</span>
                                                    <input
                                                        value={guardianForm.full_name}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, full_name: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Phone number</span>
                                                    <input
                                                        type="tel"
                                                        value={guardianForm.phone}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, phone: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Relationship to student</span>
                                                    <input
                                                        value={guardianForm.relationship}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, relationship: event.target.value }))}
                                                        placeholder="e.g. Parent, Aunt, Uncle"
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field student-checkbox">
                                                    <span>Primary guardian</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={guardianForm.is_primary}
                                                        onChange={(event) => setGuardianForm((current) => ({ ...current, is_primary: event.target.checked }))}
                                                    />
                                                </label>
                                            </div>
                                            <div className="settings-actions">
                                                <button className="primary-button" type="submit" disabled={guardianSaving}>
                                                    {guardianSaving ? "Saving..." : "Add or link guardian"}
                                                </button>
                                            </div>
                                        </form>
                                    </section>

                                    <section className="admin-edit-form">
                                        <h3>Pickup points saved for {selectedStudent.full_name}</h3>
                                        <p className="muted">Choose <strong>Edit pickup point</strong> to change an existing location without creating a duplicate. Use the form below to add an additional pickup point.</p>

                                        {pickupPointsLoading ? (
                                            <p className="muted">Loading pickup points...</p>
                                        ) : pickupPoints.length === 0 ? (
                                            <p className="muted">No pickup points have been recorded for this student.</p>
                                        ) : (
                                            <div className="admin-table-wrap">
                                                <table className="admin-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Location label</th>
                                                            <th>Latitude</th>
                                                            <th>Longitude</th>
                                                            <th>Status</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {pickupPoints.map((point) => (
                                                            <tr key={point.id}>
                                                                <td>{point.label}</td>
                                                                <td>{point.latitude}</td>
                                                                <td>{point.longitude}</td>
                                                                <td>{point.is_active ? "Active" : "Inactive"}</td>
                                                                <td>
                                                                    <button
                                                                        type="button"
                                                                        className="table-action"
                                                                        onClick={() => startPickupPointEdit(point)}
                                                                    >
                                                                        Edit pickup point
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        <h3 className="student-subheading">
                                            {editingPickupPoint ? "Update pickup point" : "Add pickup point"}
                                        </h3>
                                        <form className="admin-settings-form" onSubmit={handlePickupPointSubmit}>
                                            <div className="settings-grid">
                                                <label className="settings-field">
                                                    <span>Pickup-point label</span>
                                                    <input
                                                        value={pickupPointForm.label}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, label: event.target.value }))}
                                                        placeholder="Enter a recognisable location"
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Latitude</span>
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        min="-90"
                                                        max="90"
                                                        value={pickupPointForm.latitude}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, latitude: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field">
                                                    <span>Longitude</span>
                                                    <input
                                                        type="number"
                                                        step="any"
                                                        min="-180"
                                                        max="180"
                                                        value={pickupPointForm.longitude}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, longitude: event.target.value }))}
                                                        required
                                                    />
                                                </label>
                                                <label className="settings-field student-checkbox">
                                                    <span>Active pickup point</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={pickupPointForm.is_active}
                                                        onChange={(event) => setPickupPointForm((current) => ({ ...current, is_active: event.target.checked }))}
                                                    />
                                                </label>
                                            </div>
                                            <div className="settings-actions student-location-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-button"
                                                    onClick={captureCurrentLocation}
                                                    disabled={locationLoading}
                                                >
                                                    {locationLoading ? "Getting location..." : "Use my current location"}
                                                </button>
                                                {editingPickupPoint && (
                                                    <button
                                                        type="button"
                                                        className="secondary-button"
                                                        onClick={() => {
                                                            setEditingPickupPoint(null);
                                                            setPickupPointForm(emptyPickupPoint());
                                                        }}
                                                    >
                                                        Cancel edit
                                                    </button>
                                                )}
                                                <button className="primary-button" type="submit" disabled={pickupPointSaving}>
                                                    {pickupPointSaving ? "Saving..." : editingPickupPoint ? "Update pickup point" : "Save pickup point"}
                                                </button>
                                            </div>
                                            <p className="muted">
                                                Current location requires browser permission and a secure connection (HTTPS or localhost). Check the displayed coordinates before saving.
                                            </p>
                                        </form>
                                    </section>
                                </div>
                            </div>
                        )}
                    </section>
    );
}
