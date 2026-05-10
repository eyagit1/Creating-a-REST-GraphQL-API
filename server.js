const fs = require('fs');
const path = require('path');
const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');

const rootResolver = require('./resolvers'); // Import combined resolvers

const app = express();
const port = 5000;

const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

app.use(express.json());

// Routes
const userRoutes = require('./routes/userRoutes');
const deviceRoutes = require('./routes/deviceRoutes');

app.use('/users', userRoutes);
app.use('/devices', deviceRoutes);

// GraphQL Endpoint
app.all('/graphql', createHandler({
  schema,
  rootValue: rootResolver
}));

// Root
app.get('/', (req, res) => {
  res.json({
    message: 'Refactored REST/GraphQL API',
    endpoints: {
      rest_users: 'GET /users, POST /users, PUT /users/:id, DELETE /users/:id',
      rest_devices: 'GET /devices, POST /devices, PUT /devices/:id, DELETE /devices/:id',
      graphql: 'POST /graphql'
    }
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});