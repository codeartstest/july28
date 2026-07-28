import client from './client';
import type { DestinationListResponse, DestinationDetail, DestinationListParams } from './types';

export async function getDestinations(
  params: DestinationListParams = {}
): Promise<DestinationListResponse> {
  const response = await client.get<DestinationListResponse>('/destinations', { params });
  return response.data;
}

export async function getDestinationDetail(id: string): Promise<DestinationDetail> {
  const response = await client.get<DestinationDetail>(`/destinations/${id}`);
  return response.data;
}