import mongoose from "mongoose";

const urlSchema = new mongoose.Schema({
    full_url:{
        type: String,
        required: true
    },
    short_url:{
        type: String,
        unique:true,
        index:true

    },
    clicks:{
        type:Number,
        default: 0
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    qr_code: {
        type: String // Storing QR code as data URL
    }
})

const Url = mongoose.model("Url", urlSchema);

export default Url;