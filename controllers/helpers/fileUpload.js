const multer = require("multer");
const { Jimp } = require("jimp");
const uuid = require("uuid");

const multerOptions = {
  storage: multer.memoryStorage(),
  fileFilter: (req, file, next) => {
    const isPhoto = file.mimetype.startsWith("image/");
    next(isPhoto ? null : new Error("Invalid file type"), isPhoto);
  },
};

const uploadMiddleware = multer(multerOptions).single("photo");

exports.runVerify = (req, res) =>
  new Promise((resolve, reject) => {
    uploadMiddleware(req, res, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });

exports.resizeAndSaveImage = async (req) => {
  if (!req.file) return null;

  console.log(req.body);
  console.log("---------");
  console.log(req.file);

  const extension = req.file.mimetype.split("/")[1];
  const filename = `${uuid.v4()}.${extension}`;

  const image = await Jimp.read(req.file.buffer);
  image.resize({ w: 800, h: Jimp.AUTO });
  await image.write(`./public/uploads/${filename}`);

  return filename;
};
