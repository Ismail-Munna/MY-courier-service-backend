import pg from "pg"
import config from "../config"
import { PGVectorStore } from "@langchain/pgvector"
import { embeddings } from "./llm"

const vecorPool = new pg.Pool({
    connectionString:config.database_url,
    idleTimeoutMillis:10_000,
    keepAlive:true,


})
vecorPool.on("error",(error)=>{

   
    console.error("Vector store : idle database connection error",error.message)
})


export const vectorStore = new PGVectorStore(embeddings,{
    pool:vecorPool,
    tableName:"courier_knowledge_embeddings",
    columns:{
        idColumnName:"id",
      
        vectorColumnName:"embedding",
        contentColumnName:"content",
        metadataColumnName:"metadata"
    },
    distanceStrategy:"cosine"

})