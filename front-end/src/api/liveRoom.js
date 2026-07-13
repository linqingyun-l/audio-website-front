import request from '../utils/request'

/**
 * 创建直播间
 * POST /liveRoom/create
 * Body: { title, coverUrl }
 */
export const createLiveRoom = (data) => {
  return request({
    url: '/liveRoom/create',
    method: 'POST',
    data
  })
}

/**
 * 获取直播间详情
 * GET /liveRoom/get
 * Query: roomId
 */
export const getLiveRoom = (roomId) => {
  return request({
    url: '/liveRoom/get',
    method: 'GET',
    params: { roomId }
  })
}

/**
 * 获取开播中的直播间列表
 * GET /liveRoom/list
 */
export const listLiveRooms = () => {
  return request({
    url: '/liveRoom/list',
    method: 'GET'
  })
}

/**
 * 获取所有直播间列表（包括未开播的）
 * GET /liveRoom/listAll
 */
export const listAllLiveRooms = () => {
  return request({
    url: '/liveRoom/listAll',
    method: 'GET'
  })
}

/**
 * 获取直播间拉流地址（HLS + FLV）
 * GET /liveRoom/{roomId}/stream
 */
export const getStreamUrl = (roomId) => {
  return request({
    url: `/liveRoom/${roomId}/stream`,
    method: 'GET'
  })
}
