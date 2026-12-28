import React from "react";
import Field from "../components/Field";
export default function VehicleManagementPage({ editingVehicle, handleVehicleSubmit, vehicleFields, vehicleForm, setVehicleForm, cancelVehicleEdit, vehicleSaving, vehicles, loadVehicles, vehiclesLoading }) {
    return (
                    <section className="admin-panel">
                        <div className="section-heading">
                            <div>
                                <h2>{editingVehicle ? "Update vehicle" : "Register a vehicle"}</h2>
                                <p className="muted">
                                    Maintain the school's transport fleet and passenger capacity.
                                </p>
                            </div>
                        </div>

                        <form className="admin-settings-form" onSubmit={handleVehicleSubmit}>
                            <div className="settings-grid">
                                {vehicleFields.map((field) => (
                                    <Field
                                        key={field.name}
                                        field={field}
                                        value={vehicleForm[field.name]}
                                        onChange={(event) => setVehicleForm((current) => ({
                                            ...current,
                                            [event.target.name]: event.target.value,
                                        }))}
                                    />
                                ))}
                            </div>
                            <div className="settings-actions">
                                {editingVehicle && (
                                    <button type="button" className="secondary-button" onClick={cancelVehicleEdit}>
                                        Cancel
                                    </button>
                                )}
                                <button className="primary-button" type="submit" disabled={vehicleSaving}>
                                    {vehicleSaving ? "Saving..." : editingVehicle ? "Update vehicle" : "Register vehicle"}
                                </button>
                            </div>
                        </form>

                        <div className="admin-list-heading">
                            <h2>Registered vehicles</h2>
                            <button type="button" className="secondary-button" onClick={loadVehicles}>
                                Refresh
                            </button>
                        </div>

                        {vehiclesLoading ? (
                            <p className="muted">Loading vehicles...</p>
                        ) : vehicles.length === 0 ? (
                            <p className="muted">No vehicles were returned for this school.</p>
                        ) : (
                            <div className="admin-table-wrap">
                                <table className="admin-table">
                                    <thead>
                                        <tr>
                                            <th>Registration</th>
                                            <th>Name</th>
                                            <th>Seats</th>
                                            <th>Km/litre</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vehicles.map((vehicle) => (
                                            <tr key={vehicle.id}>
                                                <td>{vehicle.plate_number}</td>
                                                <td>{vehicle.name || "—"}</td>
                                                <td>{vehicle.passenger_seats}</td>
                                                <td>{vehicle.km_per_litre}</td>
                                                <td>{vehicle.status}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="table-action"
                                                        onClick={() => startVehicleEdit(vehicle)}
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
