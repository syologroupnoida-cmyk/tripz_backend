import * as contactInquiryService from '../services/contactInquiry/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const submit = asyncHandler(async (req, res) => {
  const data = await contactInquiryService.submitContactInquiry(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Contact inquiry submitted successfully.',
    data,
  });
});

export const listAdmin = asyncHandler(async (req, res) => {
  const data = await contactInquiryService.listContactInquiries(req.query);
  return sendSuccess(res, { message: 'Contact inquiries retrieved.', data });
});

export const markRead = asyncHandler(async (req, res) => {
  const data = await contactInquiryService.markContactInquiryRead(req.params.id);
  return sendSuccess(res, { message: 'Contact inquiry marked as read.', data });
});
