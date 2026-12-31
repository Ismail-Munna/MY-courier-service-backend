

export interface ISendChatMessagePayload {
  message: string;
  sessionId?: string;

}

export interface IChatHub {
  id: string;
  name: string;
  code: string;
  zone: string;
  address: string;
  contactNo: string;
  latitude: number | null;
  longitude: number | null;
}

export interface IChatResponse {
  sessionId: string;
  answer:string;
  hubs: IChatHub[];
}