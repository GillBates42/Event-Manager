# UpdateEventRequest


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**title** | **string** |  | [optional] [default to undefined]
**description** | **string** |  | [optional] [default to undefined]
**location** | **string** |  | [optional] [default to undefined]
**imageUrl** | **string** |  | [optional] [default to undefined]
**startDatetime** | **string** |  | [optional] [default to undefined]
**endDatetime** | **string** |  | [optional] [default to undefined]
**tags** | [**Array&lt;TagInput&gt;**](TagInput.md) |  | [optional] [default to undefined]
**participants** | [**Array&lt;ParticipantInput&gt;**](ParticipantInput.md) |  | [optional] [default to undefined]

## Example

```typescript
import { UpdateEventRequest } from './api';

const instance: UpdateEventRequest = {
    title,
    description,
    location,
    imageUrl,
    startDatetime,
    endDatetime,
    tags,
    participants,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
