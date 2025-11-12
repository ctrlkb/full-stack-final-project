import express from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import mongoose from 'mongoose';
import productRoutes from "./routes/productRoutes.js";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from '@as-integrations/express5';
import { typeDefs, resolvers } from "./graphql/index.js";
import cors from "cors";
import bodyParser from "body-parser";
import createCategoryLoader from "./loaders/categoryLoaders.js";
import createProductLoader from "./loaders/productLoaders.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// Ensure DB connects before starting the Apollo server
// connectDB returns a promise; wait for it before starting the GraphQL server below


app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// Health endpoint: returns DB connection status
app.get('/health', (req, res) => {
  const readyState = mongoose.connection && mongoose.connection.readyState;
  // readyState === 1 means connected
  const dbConnected = readyState === 1;
  res.status(dbConnected ? 200 : 503).json({ dbConnected });
});

app.use("/api/products", productRoutes);

const startApolloServer = async () => {
  // Wait for DB connection first
  await connectDB();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: true,
  });

  await server.start();

  app.use(
    "/graphql",
    bodyParser.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.split(" ")[1];

        let user = null;
        if (token) {
          try {
            user = jwt.verify(token, process.env.JWT_SECRET);
          } catch (err) {
            user = null;
          }
        }

        const loaders = {
          categoryLoader: createCategoryLoader(),
          productLoader: createProductLoader(),
        };

        return { user, loaders, reqId: req.headers["x-request-id"] || null };
      },
    })
  );

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}/graphql`);
  });
};

startApolloServer();
