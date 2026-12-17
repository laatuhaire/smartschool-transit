import mongoose from "mongoose";

const locationPointSchema = new mongoose.Schema({
    trip_id: {
        type: Number,
        required: true
    },
    latitude: {
        type: Number,
        required: true
    },
    longitude: {
        type: Number,
        required: true
    },
    accuracy_m: {
        type: Number,
        default: null
    },
    speed: {
        type: Number,
        default: null
    },
    device_time: {
        type: Date,
        required: true
    }
}, {
    collection: "location_points",
    versionKey: false
});

const LocationPoint = mongoose.model(
    "LocationPoint",
    locationPointSchema
);

export default LocationPoint;
