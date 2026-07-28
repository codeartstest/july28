import client from './client';
import type { DestinationListResponse, DestinationDetail, DestinationListParams } from './types';

export async function getDestinations(
  params: DestinationListParams = {},
  signal?: AbortSignal
): Promise<DestinationListResponse> {
  const response = await client.get<DestinationListResponse>('/destinations', { params, signal });
  return response.data;
}

export async function getDestinationDetail(
  id: string,
  signal?: AbortSignal
): Promise<DestinationDetail> {
  const response = await client.get<DestinationDetail>(`/destinations/${id}`, { signal });
  return response.data;
}
