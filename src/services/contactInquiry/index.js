import { ApiError } from '../../utils/ApiError.js';
import * as contactInquiryRepo from '../../repositories/contactInquiry.repository.js';

export const submitContactInquiry = (data) => contactInquiryRepo.createContactInquiry(data);

export const listContactInquiries = (query) => contactInquiryRepo.listContactInquiries(query);

export const markContactInquiryRead = async (id) => {
  const changed = await contactInquiryRepo.markContactInquiryRead(id);
  if (changed.count !== 1) throw ApiError.notFound('Contact inquiry not found.');
  return contactInquiryRepo.findContactInquiryById(id);
};
