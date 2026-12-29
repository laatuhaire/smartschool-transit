export default function AccessRequestsPage({ loadPendingAccounts, pendingAccountsLoading, pendingAccounts, approveAccount, approvingAccountId }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>Review new stakeholder registrations</h2>
                                <p className="muted">Approve accounts only after confirming the person's role and relationship with this school.</p>
                            </div>
                            <button type="button" className="secondary-button" onClick={loadPendingAccounts} disabled={pendingAccountsLoading}>Refresh</button>
                        </div>
                        {pendingAccountsLoading ? (
                            <p className="empty-state">Loading access requests...</p>
                        ) : pendingAccounts.length === 0 ? (
                            <p className="empty-state">There are no pending account registrations for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead><tr><th>Name</th><th>Email</th><th>Requested role</th><th>Submitted</th><th>Action</th></tr></thead>
                                    <tbody>
                                        {pendingAccounts.map(account => (
                                            <tr key={account.id}>
                                                <td>{account.full_name}</td>
                                                <td>{account.email}</td>
                                                <td>{account.role}</td>
                                                <td>{account.created_at ? new Date(account.created_at).toLocaleDateString() : "—"}</td>
                                                <td><button type="button" className="primary-button" onClick={() => approveAccount(account.id)} disabled={approvingAccountId !== null}>{approvingAccountId === account.id ? "Approving..." : "Approve"}</button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        <p className="muted small-text">Approval activates the account. Drivers must still have their licence and safety requirements checked before being assigned or starting trips.</p>
                    </section>
    );
}
