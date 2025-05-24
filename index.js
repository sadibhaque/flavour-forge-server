const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();


const app = express();
const port = process.env.PORT || 5000;

// middleware
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.tz1fhvr.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


// create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    app.post('/add-recipe', async (req, res) => {
        const recipe = req.body;
        const result = await client.db('flavourForge').collection('recipes').insertOne(recipe);
        res.send(result);
    });
    
    app.get('/all-recipes', async (req, res) => {
        const cursor = client.db('flavourForge').collection('recipes');
        const result = await cursor.find().sort({ likes: -1 }).toArray();
        res.send(result);
    });

    
    app.get('/all-recipes/:id', async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await client.db('flavourForge').collection('recipes').findOne(query);
        res.send(result);
    });


    app.delete('/all-recipes/:id', async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await client.db('flavourForge').collection('recipes').deleteOne(query);
        res.send(result);
    });


    app.get('/my-recipes', async (req, res) => {
        const userId = req.query.user_id;
        if (!userId) {
            return res.status(400).send({ error: 'Missing user_id query parameter' });
        }
        const query = { user_id: userId };
        const result = await client.db('flavourForge').collection('recipes').find(query).toArray();
        res.send(result);
    })


    app.delete('/my-recipes/:id', async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await client.db('flavourForge').collection('recipes').deleteOne(query);
        res.send(result);
    });

    
    app.put('/all-recipes/:id', async (req, res) => {
        const id = req.params.id;
        const updatedRecipe = req.body;
        const query = { _id: new ObjectId(id) };

        const updateDoc = {
            $set: updatedRecipe,
        };

        const result = await client.db('flavourForge').collection('recipes').updateOne(query, updateDoc);
        res.send(result);
    });

    app.patch('/all-recipes/:id/like', async (req, res) => {
        const { id } = req.params;
        const result = await client.db('flavourForge').collection('recipes')
            .findOneAndUpdate(
                { _id: new ObjectId(id) },
                { $inc: { likes: 1 } },
                { returnDocument: 'after' }
            );
        res.send(result.value);
    });


    app.get('/top-recipes', async (req, res) => {
        const top = await client.db('flavourForge')
            .collection('recipes')
            .find()
            .sort({ likes: -1 })
            .limit(6)
            .toArray();
        res.send(top);
    });

    // wishlist 


    app.post('/add-to-wishlist', async (req, res) => {
        const recipe = req.body;
        const result = await client.db('flavourForge').collection('wishlist').insertOne(recipe);

        res.send(result);
    })

    app.get('/all-wishlist', async (req, res) => {
        const cursor = client.db('flavourForge').collection('wishlist');
        const result = await cursor.find().sort({ likes: -1 }).toArray();
        res.send(result);
    })


    app.get('/all-wishlist/:id', async (req, res) => {
        const id = req.params.id;
        const query = { user : id };
        const result = await client.db('flavourForge').collection('wishlist').find(query).toArray();
        res.send(result);
    })
    app.get('/check-wishlist/:id', async (req, res) => {
        const id = req.params.id;
        const query = { recipeId : id };
        const result = await client.db('flavourForge').collection('wishlist').find(query).toArray();
        res.send(result);
    })

    app.delete('/all-wishlist/:id', async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await client.db('flavourForge').collection('wishlist').deleteOne(query);
        res.send(result);
    });


    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);




app.get('/', (req, res) => {
    res.send('Crud Server is Running !');
})

app.listen(port, () => {
    console.log('port listening on : ', port);
})