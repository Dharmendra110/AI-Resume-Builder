import app from "./app.js";

const PORT = process.env.PORT || 8138;

app.listen(PORT, () => {
  console.log(`Server Running on Port ${PORT}`);
});