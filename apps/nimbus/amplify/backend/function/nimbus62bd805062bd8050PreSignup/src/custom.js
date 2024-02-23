/**
 * @type {import('@types/aws-lambda').APIGatewayProxyHandler}
 */
exports.handler = async (event, context) => {
  
  event.response.autoConfirmUser = true;
  event.response.autoVerifyEmail = true;

  return event;
};
