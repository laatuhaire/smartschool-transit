import mongoose from "mongoose";

const auditEntrySchema = new mongoose.Schema({
    actor_id: {
        type: Number,
        required: true
    },
    action: {
        type: String,
        required: true
    },
    entity: {
        type: String,
        required: true
    },
    entity_id: {
        type: Number,
        required: true
    },
    time: {
        type: Date,
        required: true,
        default: Date.now
    }
}, {
    collection: "audit_entries",
    versionKey: false
});

const AuditEntry = mongoose.model(
    "AuditEntry",
    auditEntrySchema
);

export default AuditEntry;
