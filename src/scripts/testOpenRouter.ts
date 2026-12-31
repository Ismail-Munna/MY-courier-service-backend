import { chatModel, embeddings } from "../lib/llm"

const main = async() => {
    const vector = await embeddings.embedQuery("Dhaka Metro in HUB-DHA-03 code")

    console.log("Embedding Dimension:", vector.length)
    console.log("First 4 numbers:" ,vector.slice(0,4))

    const reply = await chatModel.invoke(
        "Say hello to the best courier service"
    
    )



    console.log("Chat reply :",reply.content)
}
main().catch((error)=>{
    console.log(error)
    process.exit(1)
})