const onboardingService = require('../services/onboarding.service');
const { successResponse, paginatedResponse } = require('../utils/apiResponse.util');

const initiateOnboarding = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.initiateOnboarding(req.params.employeeId, req.user);
    return successResponse(res, { statusCode: 201, message: 'Onboarding initiated', data: onboarding });
  } catch (err) { next(err); }
};

const getAllOnboardings = async (req, res, next) => {
  try {
    const { requests, total, page, limit } = await onboardingService.getAllOnboardings(req.query);
    return paginatedResponse(res, { message: 'Onboardings fetched', data: requests, page, limit, total });
  } catch (err) { next(err); }
};

const getOnboarding = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.getOnboarding(req.params.id);
    return successResponse(res, { message: 'Onboarding fetched', data: onboarding });
  } catch (err) { next(err); }
};

const getOnboardingByEmployee = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.getOnboardingByEmployee(req.params.employeeId);
    return successResponse(res, { message: 'Onboarding fetched', data: onboarding });
  } catch (err) { next(err); }
};

const advanceStage = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.advanceStage(
      req.params.id,
      parseInt(req.params.stageNumber),
      req.user,
      req.body.notes
    );
    return successResponse(res, { message: 'Stage advanced', data: onboarding });
  } catch (err) { next(err); }
};

const failStage = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.failStage(
      req.params.id,
      parseInt(req.params.stageNumber),
      req.user,
      req.body.failureReason,
      req.body.notes
    );
    return successResponse(res, { message: 'Stage marked as failed', data: onboarding });
  } catch (err) { next(err); }
};

const retryStage = async (req, res, next) => {
  try {
    const onboarding = await onboardingService.retryFailedStage(
      req.params.id,
      parseInt(req.params.stageNumber),
      req.user,
      req.body.notes
    );
    return successResponse(res, { message: 'Stage retry initiated', data: onboarding });
  } catch (err) { next(err); }
};

module.exports = { initiateOnboarding, getAllOnboardings, getOnboarding, getOnboardingByEmployee, advanceStage, failStage, retryStage };
