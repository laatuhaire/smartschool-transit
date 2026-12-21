import mongoose from "mongoose";

const locationPointSchema = new mongoose.Schema({
    trip_id: {
        type: Number,
        required: true,
        min: 1,
        index: true
    },
    latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
    },
    longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
    },
    accuracy_m: {
        type: Number,
        default: null,
        min: 0
    },
    speed: {
        type: Number,
        default: null,
        min: 0
    },
    device_time: {
        type: Date,
        required: true
    },
    received_at: {
        type: Date,
        required: true,
        default: Date.now
    }
}, {
    collection: "location_points",
    versionKey: false
});

locationPointSchema.index({
    trip_id: 1,
    received_at: -1
});

const LocationPoint = mongoose.models.LocationPoint ||
    mongoose.model("LocationPoint", locationPointSchema);

export default LocationPoint;
